const { pool } = require('../config/db');

async function findEnrollment(db, studentId, courseId, lock = false) {
  const [rows] = await db.execute(
    `SELECT enrollment_id FROM enrollments
     WHERE student_id = ? AND course_id = ? AND status <> 'DROPPED'${lock ? ' FOR UPDATE' : ''}`,
    [studentId, courseId]
  );
  return rows[0];
}

// Get assessment details and questions for taking test
async function getAssessmentById(req, res) {
  try {
    const assessmentId = Number(req.params.id);
    if (!Number.isSafeInteger(assessmentId) || assessmentId < 1) {
      return res.status(400).json({ success: false, message: 'Invalid assessment ID.' });
    }
    const userId = req.user.id;
    const isEducator = req.user.role === 'EDUCATOR';

    const [assessments] = await pool.execute(
      `SELECT a.*, c.course_code, c.title AS course_title, c.educator_id
       FROM assessments a
       JOIN courses c ON a.course_id = c.course_id
       WHERE a.assessment_id = ?`,
      [assessmentId]
    );

    if (assessments.length === 0) {
      return res.status(404).json({ success: false, message: 'Assessment not found.' });
    }

    const assessment = assessments[0];

    const canView = isEducator
      ? assessment.educator_id === userId
      : req.user.role === 'STUDENT' && assessment.is_active &&
        await findEnrollment(pool, userId, assessment.course_id);
    if (!canView) {
      return res.status(403).json({ success: false, message: 'You do not have access to this assessment.' });
    }
    delete assessment.educator_id;

    // Fetch questions
    const [questions] = await pool.execute(
      `SELECT question_id, question_text, marks ${isEducator ? ', explanation' : ''}
       FROM questions 
       WHERE assessment_id = ? 
       ORDER BY question_id ASC`,
      [assessmentId]
    );

    // Fetch options
    const [options] = await pool.execute(
      `SELECT option_id, question_id, option_text ${isEducator ? ', is_correct' : ''}
       FROM question_options 
       WHERE question_id IN (SELECT question_id FROM questions WHERE assessment_id = ?)
       ORDER BY option_id ASC`,
      [assessmentId]
    );

    const optionsByQuestion = {};
    for (const opt of options) {
      if (!optionsByQuestion[opt.question_id]) optionsByQuestion[opt.question_id] = [];
      optionsByQuestion[opt.question_id].push(opt);
    }

    const questionsWithOptions = questions.map((q) => ({
      ...q,
      options: optionsByQuestion[q.question_id] || [],
    }));

    // Fetch past attempts if student
    let pastAttempts = [];
    if (!isEducator) {
      const [attempts] = await pool.execute(
        `SELECT * FROM assessment_attempts 
         WHERE student_id = ? AND assessment_id = ? 
         ORDER BY attempt_date DESC`,
        [userId, assessmentId]
      );
      pastAttempts = attempts;
    }

    return res.json({
      success: true,
      assessment: {
        ...assessment,
        questions: questionsWithOptions,
        pastAttempts,
      },
    });
  } catch (error) {
    console.error('Error in getAssessmentById:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
}

// Submit assessment answers & grade attempt (MCQ Engine)
async function submitAttempt(req, res) {
  let connection;

  try {
    const studentId = req.user.id;
    const assessmentId = Number(req.params.id);
    const { answers = {} } = req.body; // Map of { questionId: selectedOptionId }

    if (!Number.isSafeInteger(assessmentId) || assessmentId < 1 ||
        !answers || typeof answers !== 'object' || Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Invalid assessment ID or answers.' });
    }
    connection = await pool.getConnection();

    // 1. Fetch assessment metadata
    const [assessments] = await connection.execute(
      `SELECT a.*, c.course_code, c.title AS course_title
       FROM assessments a
       JOIN courses c ON a.course_id = c.course_id
       WHERE a.assessment_id = ?`,
      [assessmentId]
    );

    if (assessments.length === 0) {
      return res.status(404).json({ success: false, message: 'Assessment not found.' });
    }

    const assessment = assessments[0];

    await connection.beginTransaction();
    if (!assessment.is_active || !await findEnrollment(connection, studentId, assessment.course_id, true)) {
      await connection.rollback();
      return res.status(403).json({ success: false, message: 'An active course enrollment is required.' });
    }

    // Fetch every question and its valid options for grading.
    const [rows] = await connection.execute(
      `SELECT q.question_id, q.marks, q.explanation, qo.option_id, qo.is_correct
       FROM questions q
       LEFT JOIN question_options qo ON q.question_id = qo.question_id
       WHERE q.assessment_id = ?`,
      [assessmentId]
    );
    const questions = new Map();
    for (const row of rows) {
      if (!questions.has(row.question_id)) {
        questions.set(row.question_id, { ...row, options: new Set(), correct: [] });
      }
      const question = questions.get(row.question_id);
      if (row.option_id !== null) question.options.add(row.option_id);
      if (row.is_correct) question.correct.push(row.option_id);
    }

    if (!questions.size || [...questions.values()].some(q => q.correct.length !== 1 || q.options.size < 2)) {
      await connection.rollback();
      return res.status(409).json({ success: false, message: 'This assessment has incomplete questions.' });
    }

    for (const [questionId, optionId] of Object.entries(answers)) {
      const question = questions.get(Number(questionId));
      if (!question || String(question.question_id) !== questionId ||
          !['number', 'string'].includes(typeof optionId) || !question.options.has(Number(optionId))) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'An answer does not match an option for its question.' });
      }
    }

    let scoreObtained = 0;
    let totalMarks = 0;
    const questionReview = [];
    const answerRecords = [];

    for (const q of questions.values()) {
      const qMarks = Number(q.marks) || 10;
      totalMarks += qMarks;

      const userSelected = answers[q.question_id] ? parseInt(answers[q.question_id], 10) : null;
      const isCorrect = userSelected !== null && userSelected === q.correct[0];

      if (isCorrect) {
        scoreObtained += qMarks;
      }

      questionReview.push({
        questionId: q.question_id,
        selectedOptionId: userSelected,
        correctOptionId: q.correct[0],
        isCorrect,
        explanation: q.explanation,
      });

      answerRecords.push({
        questionId: q.question_id,
        selectedOptionId: userSelected,
        isCorrect,
      });
    }

    const percentage = totalMarks > 0 
      ? Number(((scoreObtained / totalMarks) * 100).toFixed(2)) 
      : 0.00;

    const isPassed = percentage >= Number(assessment.pass_marks);

    // Insert into assessment_attempts
    const [attemptResult] = await connection.execute(
      `INSERT INTO assessment_attempts (student_id, assessment_id, score_obtained, total_marks, percentage, is_passed)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [studentId, assessmentId, scoreObtained, totalMarks, percentage, isPassed]
    );

    const attemptId = attemptResult.insertId;

    // Insert answer logs
    for (const ans of answerRecords) {
      await connection.execute(
        `INSERT INTO attempt_answers (attempt_id, question_id, selected_option_id, is_correct)
         VALUES (?, ?, ?, ?)`,
        [attemptId, ans.questionId, ans.selectedOptionId, ans.isCorrect]
      );
    }

    // Log student activity
    await connection.execute(
      `INSERT INTO student_activity (student_id, activity_type, description)
       VALUES (?, 'TEST_ATTEMPT', ?)`,
      [
        studentId,
        `Attempted ${assessment.title} - Score: ${percentage}% (${isPassed ? 'PASSED' : 'FAILED'})`,
      ]
    );

    // Read the certificate generated by the trigger before committing the attempt.
    const [certRows] = await connection.execute(
      `SELECT * FROM certificates WHERE student_id = ? AND course_id = ?`,
      [studentId, assessment.course_id]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: isPassed 
        ? `Congratulations! You passed with ${percentage}% score.` 
        : `You scored ${percentage}%. Pass mark is ${assessment.pass_marks}%. Please review and try again.`,
      result: {
        attemptId,
        scoreObtained,
        totalMarks,
        percentage,
        isPassed,
        certificate: certRows[0] || null,
        questionReview,
      },
    });
  } catch (error) {
    if (connection) await connection.rollback();
    console.error('Assessment submission error:', error);
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection?.release();
  }
}

// Create new assessment with questions and options (Educator only)
async function createAssessment(req, res) {
  let connection;

  try {
    const {
      course_id,
      module_id,
      title,
      type = 'TOPIC_TEST',
      duration_minutes = 30,
      pass_marks = 60,
      questions = [],
    } = req.body;

    if (!course_id || typeof title !== 'string' || !title.trim() || !Array.isArray(questions) || !questions.length) {
      return res.status(400).json({
        success: false,
        message: 'Course ID, title, and at least one question are required.',
      });
    }

    const [courses] = await pool.execute(
      'SELECT course_id FROM courses WHERE course_id = ? AND educator_id = ?',
      [course_id, req.user.id]
    );
    if (!courses.length) {
      return res.status(403).json({ success: false, message: 'You can only add assessments to your own courses.' });
    }

    if (questions.some(q => typeof q?.question_text !== 'string' || !q.question_text.trim() ||
      !Array.isArray(q.options) || q.options.length < 2 ||
      q.options.some(option => typeof option?.option_text !== 'string' || !option.option_text.trim()) ||
      q.options.filter(option => option.is_correct).length !== 1)) {
      return res.status(400).json({
        success: false,
        message: 'Each question requires at least two options and exactly one correct answer.',
      });
    }

    if (module_id) {
      const [modules] = await pool.execute(
        'SELECT module_id FROM course_modules WHERE module_id = ? AND course_id = ?',
        [module_id, course_id]
      );
      if (!modules.length) {
        return res.status(400).json({ success: false, message: 'The selected module does not belong to this course.' });
      }
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    let calculatedTotalMarks = 0;
    for (const q of questions) {
      calculatedTotalMarks += Number(q.marks || 10);
    }

    const [assessmentResult] = await connection.execute(
      `INSERT INTO assessments (course_id, module_id, title, type, duration_minutes, total_marks, pass_marks)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        course_id,
        module_id || null,
        title.trim(),
        type,
        duration_minutes,
        calculatedTotalMarks || 100,
        pass_marks,
      ]
    );

    const assessmentId = assessmentResult.insertId;

    for (const q of questions) {
      const [qResult] = await connection.execute(
        `INSERT INTO questions (assessment_id, question_text, marks, explanation)
         VALUES (?, ?, ?, ?)`,
        [assessmentId, q.question_text.trim(), q.marks || 10, q.explanation || null]
      );

      const qId = qResult.insertId;

      if (Array.isArray(q.options)) {
        for (const opt of q.options) {
          await connection.execute(
            `INSERT INTO question_options (question_id, option_text, is_correct)
             VALUES (?, ?, ?)`,
            [qId, opt.option_text.trim(), opt.is_correct ? 1 : 0]
          );
        }
      }
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Assessment created successfully with questions.',
      assessmentId,
    });
  } catch (error) {
    if (connection) await connection.rollback();
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    connection?.release();
  }
}

module.exports = {
  getAssessmentById,
  submitAttempt,
  createAssessment,
};
