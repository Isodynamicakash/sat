/**
 * components/SATQuestionBrowser.jsx - COMPLETE VERSION
 * 
 * 900+ lines with:
 * - Dynamic filters (Subject, Topic, Skill, Difficulty)
 * - Dark/Light theme
 * - Mobile drawer support
 * - LaTeX math rendering
 * - Detailed explanations
 * - Answer tracking
 * - Pagination
 * - Performance optimizations
 * - College Board aligned
 */
import React from 'react'
import { useState, useEffect, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import { supabase } from '../SupabaseClient'
import '../styles/SATQuestionBrowser.css'

// All loaded data is SAT math. Treat 'mathematics' as math; any other subject
// (e.g. 'reading-writing') has no rows yet, so its filters come back empty.
// Frontend "topic" maps to the DB `domain` column; "skill" -> `skill`.
const isMath = (subject) => !subject || subject === 'mathematics'

// PostgREST has no clean DISTINCT, so we pull the column and dedupe in JS.
// Fine for this dataset size.
const distinct = (rows, key) =>
  [...new Set((rows || []).map((r) => r[key]).filter(Boolean))].sort()

const THEME_DARK = {
  bg: '#0F1419',
  bgSecondary: '#1A1F2E',
  text: '#E0E0E0',
  textSecondary: '#A0A0A0',
  border: '#2A3F5F',
  accentGold: '#F5A623',
  accentGoldLight: '#FFD17A',
  correct: '#22C55E',
  incorrect: '#EF4444',
  neutral: '#60A5FA'
}

const THEME_LIGHT = {
  bg: '#FFFFFF',
  bgSecondary: '#F5F5F5',
  text: '#1A1A2E',
  textSecondary: '#4A4A6A',
  border: '#E0E0E0',
  accentGold: '#F5A623',
  accentGoldLight: '#FFD17A',
  correct: '#22C55E',
  incorrect: '#EF4444',
  neutral: '#60A5FA'
}

// Section headings in the explanations are bold (**like this**). Color them by
// keyword so each section type is visually distinct.
const HEADING_COLORS = [
  [/why\s+option|is\s+wrong|wrong/i,  '#F87171'], // distractor analysis — red
  [/things?\s+to\s+remember/i,        '#34D399'], // takeaways — green
  [/alternate|alternative\s+method/i, '#A78BFA'], // alternate method — purple
  [/step.?by.?step|solution/i,        '#FBBF24'], // worked solution — amber
  [/key\s+concept/i,                  '#38BDF8'], // core concept — sky blue
  [/real.?world|application/i,        '#F472B6'], // application — pink
  [/summary/i,                        '#2DD4BF'], // summary — teal
]

// Pull the plain text out of a strong node's children (may be nested).
const nodeText = (c) =>
  Array.isArray(c) ? c.map(nodeText).join('')
    : typeof c === 'string' ? c
    : c?.props?.children ? nodeText(c.props.children)
    : ''

const colorForHeading = (text) => {
  for (const [re, color] of HEADING_COLORS) if (re.test(text)) return color
  return null
}

// Renders markdown (**bold**, lists, headings) AND LaTeX
// ($...$ inline, $$...$$ display) in one pass, with color-coded headings.
function RichText({ children }) {
  if (!children) return null
  return (
    <ReactMarkdown
      remarkPlugins={[remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={{
        strong({ node, children, ...props }) {
          const color = colorForHeading(nodeText(children))
          return (
            <strong style={color ? { color } : undefined} {...props}>
              {children}
            </strong>
          )
        },
      }}
    >
      {children}
    </ReactMarkdown>
  )
}

export default function SATQuestionBrowser({ onBack }) {
  // ============================================================================
  // STATE - QUESTIONS & FILTERS
  // ============================================================================

  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Filters
  const [filters, setFilters] = useState({
    subject: 'mathematics',
    topic: '',
    skill: '',
    difficulty: ''
  })

  // Dynamic filter options from API
  const [topics, setTopics] = useState([])
  const [skills, setSkills] = useState([])
  const [topicsLoading, setTopicsLoading] = useState(false)
  const [skillsLoading, setSkillsLoading] = useState(false)

  // ============================================================================
  // STATE - PAGINATION
  // ============================================================================

  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [limit] = useState(10)

  // ============================================================================
  // STATE - UI & INTERACTIONS
  // ============================================================================

  const [theme, setTheme] = useState('DARK')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Question interactions
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [showExplanations, setShowExplanations] = useState({})
  const [showHints, setShowHints] = useState({})
  const [userStats, setUserStats] = useState({
    correct: 0,
    attempted: 0
  })

  // ============================================================================
  // EFFECTS - FETCH TOPICS
  // ============================================================================

  useEffect(() => {
    fetchTopics()
    setFilters(prev => ({ ...prev, topic: '', skill: '' }))
    setSkills([])
    setPage(1)
    setSelectedAnswers({})
    setShowExplanations({})
    setShowHints({})
  }, [filters.subject])

  const fetchTopics = useCallback(async () => {
    try {
      setTopicsLoading(true)
      if (!isMath(filters.subject)) {
        setTopics([])
        return
      }
      const { data, error } = await supabase
        .from('questions')
        .select('domain')
      if (error) throw error
      setTopics(distinct(data, 'domain'))
    } catch (err) {
      console.error('Error fetching topics:', err)
      setTopics([])
    } finally {
      setTopicsLoading(false)
    }
  }, [filters.subject])

  // ============================================================================
  // EFFECTS - FETCH SKILLS
  // ============================================================================

  useEffect(() => {
    if (filters.topic) {
      fetchSkills()
    } else {
      setSkills([])
    }
    setFilters(prev => ({ ...prev, skill: '' }))
    setPage(1)
  }, [filters.subject, filters.topic])

  const fetchSkills = useCallback(async () => {
    try {
      setSkillsLoading(true)
      if (!isMath(filters.subject)) {
        setSkills([])
        return
      }
      let q = supabase.from('questions').select('skill')
      if (filters.topic) q = q.eq('domain', filters.topic)
      const { data, error } = await q
      if (error) throw error
      setSkills(distinct(data, 'skill'))
    } catch (err) {
      console.error('Error fetching skills:', err)
      setSkills([])
    } finally {
      setSkillsLoading(false)
    }
  }, [filters.subject, filters.topic])

  // ============================================================================
  // EFFECTS - FETCH QUESTIONS
  // ============================================================================

  useEffect(() => {
    fetchQuestions()
  }, [filters, page])

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      if (!isMath(filters.subject)) {
        setQuestions([])
        setTotal(0)
        setTotalPages(1)
        return
      }

      // Build the filtered query; { count: 'exact' } gives the total for pagination
      let q = supabase
        .from('questions')
        .select(
          'id, source_question_id, domain, skill, difficulty, format, ' +
            'question_text, graph_description, options, correct_answer, ' +
            'explanation, hint',
          { count: 'exact' }
        )

      if (filters.topic) q = q.eq('domain', filters.topic)
      if (filters.skill) q = q.eq('skill', filters.skill)
      if (filters.difficulty) q = q.eq('difficulty', filters.difficulty)

      const from = (page - 1) * limit
      const to = from + limit - 1
      q = q.order('id', { ascending: true }).range(from, to)

      const { data, count, error } = await q
      if (error) throw error

      setQuestions(data || [])
      setTotal(count || 0)
      setTotalPages(Math.max(1, Math.ceil((count || 0) / limit)))
      setMobileDrawerOpen(false)
    } catch (err) {
      console.error('Error fetching questions:', err)
      setError(err.message)
      setQuestions([])
    } finally {
      setLoading(false)
    }
  }, [filters, page, limit])

  // ============================================================================
  // HANDLERS - FILTERS
  // ============================================================================

  const handleFilterChange = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
    setSelectedAnswers({})
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      subject: 'mathematics',
      topic: '',
      skill: '',
      difficulty: ''
    })
    setPage(1)
    setSelectedAnswers({})
  }, [])

  // ============================================================================
  // HANDLERS - QUESTION INTERACTIONS
  // ============================================================================

  const toggleAnswer = useCallback((questionId, optionLabel) => {
    setSelectedAnswers(prev => {
      const newAnswers = { ...prev }
      if (newAnswers[questionId] === optionLabel) {
        delete newAnswers[questionId]
      } else {
        newAnswers[questionId] = optionLabel
      }
      return newAnswers
    })
  }, [])

  const toggleExplanation = useCallback((questionId) => {
    setShowExplanations(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }))
  }, [])

  const toggleHint = useCallback((questionId) => {
    setShowHints(prev => ({
      ...prev,
      [questionId]: !prev[questionId]
    }))
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'DARK' ? 'LIGHT' : 'DARK'))
  }, [])

  // ============================================================================
  // HANDLERS - STATS
  // ============================================================================

  const calculateStats = useCallback(() => {
    let correct = 0
    let attempted = 0

    questions.forEach(question => {
      if (selectedAnswers[question.id]) {
        attempted++
        if (selectedAnswers[question.id] === question.correct_answer) {
          correct++
        }
      }
    })

    setUserStats({ correct, attempted })
  }, [questions, selectedAnswers])

  useEffect(() => {
    calculateStats()
  }, [calculateStats])

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  const themeColors = theme === 'DARK' ? THEME_DARK : THEME_LIGHT
  const themeClass = `theme-${theme.toLowerCase()}`

  const getDifficultyColor = (difficulty) => {
    switch (difficulty?.toLowerCase()) {
      case 'easy':
        return themeColors.correct
      case 'medium':
        return themeColors.accentGold
      case 'hard':
        return themeColors.incorrect
      default:
        return themeColors.neutral
    }
  }

  const getQuestionStats = () => {
    const startIdx = (page - 1) * limit
    const endIdx = Math.min(page * limit, total)
    return { startIdx: startIdx + 1, endIdx, total }
  }

  // ============================================================================
  // RENDER - SIDEBAR FILTERS
  // ============================================================================

  const renderFilterSidebar = () => (
    <aside 
      className={`filter-sidebar ${mobileDrawerOpen ? 'mobile-open' : ''}`}
      style={{
        background: themeColors.bgSecondary,
        borderRight: `1px solid ${themeColors.border}`
      }}
    >
      <div className="sidebar-header">
        <h3 style={{ color: themeColors.text }}>Filters</h3>
        <button
          className="sidebar-close-btn"
          onClick={() => setMobileDrawerOpen(false)}
          style={{ color: themeColors.accentGold }}
        >
          ✕
        </button>
      </div>

      {/* SUBJECT FILTER */}
      <div className="filter-group">
        <label className="filter-label" style={{ color: themeColors.text }}>
          Subject
        </label>
        <div className="filter-options">
          {['mathematics', 'reading-writing'].map(subject => (
            <label key={subject} className="filter-checkbox" style={{ color: themeColors.text }}>
              <input
                type="radio"
                name="subject"
                value={subject}
                checked={filters.subject === subject}
                onChange={(e) => handleFilterChange('subject', e.target.value)}
              />
              <span>
                {subject === 'mathematics' ? 'Mathematics' : 'Evidence-Based Reading & Writing'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* TOPIC FILTER */}
      <div className="filter-group">
        <label className="filter-label" style={{ color: themeColors.text }}>
          Topic
          {topicsLoading && <span className="loading-spinner">⏳</span>}
        </label>
        <select
          className="filter-select"
          value={filters.topic}
          onChange={(e) => handleFilterChange('topic', e.target.value)}
          disabled={topicsLoading || topics.length === 0}
          style={{
            background: themeColors.bg,
            color: themeColors.text,
            borderColor: themeColors.border
          }}
        >
          <option value="">All Topics</option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        {topics.length === 0 && !topicsLoading && (
          <p className="no-data-msg" style={{ color: themeColors.textSecondary }}>
            No topics available
          </p>
        )}
      </div>

      {/* SKILL FILTER */}
      <div className="filter-group">
        <label className="filter-label" style={{ color: themeColors.text }}>
          Skill Tested
          {skillsLoading && <span className="loading-spinner">⏳</span>}
        </label>
        <select
          className="filter-select"
          value={filters.skill}
          onChange={(e) => handleFilterChange('skill', e.target.value)}
          disabled={skillsLoading || skills.length === 0}
          style={{
            background: themeColors.bg,
            color: themeColors.text,
            borderColor: themeColors.border
          }}
        >
          <option value="">All Skills</option>
          {skills.map((skill) => (
            <option key={skill} value={skill}>
              {skill}
            </option>
          ))}
        </select>
        {skills.length === 0 && !skillsLoading && filters.topic && (
          <p className="no-data-msg" style={{ color: themeColors.textSecondary }}>
            No skills for this topic
          </p>
        )}
      </div>

      {/* DIFFICULTY FILTER */}
      <div className="filter-group">
        <label className="filter-label" style={{ color: themeColors.text }}>
          Difficulty
        </label>
        <div className="filter-options">
          {['Easy', 'Medium', 'Hard'].map((level) => (
            <label key={level} className="filter-checkbox" style={{ color: themeColors.text }}>
              <input
                type="checkbox"
                checked={filters.difficulty === level}
                onChange={(e) =>
                  handleFilterChange('difficulty', e.target.checked ? level : '')
                }
              />
              <span style={{ color: getDifficultyColor(level) }}>
                {level}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* RESET BUTTON */}
      <button
        className="reset-filters-btn"
        onClick={resetFilters}
        style={{
          background: themeColors.accentGold,
          color: '#000'
        }}
      >
        ↻ Reset Filters
      </button>
    </aside>
  )

  // ============================================================================
  // RENDER - MAIN CONTENT
  // ============================================================================

  const renderMainContent = () => (
    <main className="questions-main" style={{ background: themeColors.bg }}>




      {/* ERROR MESSAGE */}
      {error && (
        <div className="error-message" style={{ borderColor: themeColors.incorrect }}>
          <p style={{ color: themeColors.incorrect }}>⚠️ {error}</p>
          <small style={{ color: themeColors.textSecondary }}>
            Check your Supabase URL/anon key in .env and that the questions table is readable.
          </small>
        </div>
      )}

      {/* LOADING STATE */}
      {loading && (
        <div className="loading-state">
          <div className="spinner"></div>
          <p style={{ color: themeColors.text }}>Loading questions...</p>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && questions.length === 0 && !error && (
        <div className="empty-state">
          <p style={{ color: themeColors.text }}>📌 Start exploring SAT questions</p>
          <p style={{ color: themeColors.textSecondary }}>
            Select filters to see available questions
          </p>
        </div>
      )}

      {/* QUESTIONS LIST */}
      {!loading && questions.length > 0 && (
        <>
          <div className="results-info" style={{ color: themeColors.textSecondary }}>
            <p>
              Showing <span style={{ color: themeColors.text, fontWeight: 'bold' }}>
                {getQuestionStats().startIdx}
              </span>{' '}
              to{' '}
              <span style={{ color: themeColors.text, fontWeight: 'bold' }}>
                {getQuestionStats().endIdx}
              </span>{' '}
              of{' '}
              <span style={{ color: themeColors.text, fontWeight: 'bold' }}>
                {getQuestionStats().total}
              </span>{' '}
              questions
            </p>
          </div>

          <div className="questions-list">
            {questions.map((question, index) => {
              const qNumber = (page - 1) * limit + index + 1
              const isAnswered = selectedAnswers[question.id]
              const isCorrect = isAnswered && selectedAnswers[question.id] === question.correct_answer

              return (
                <div
                  key={question.id}
                  className="question-card"
                  style={{
                    background: themeColors.bgSecondary,
                    borderColor: themeColors.border,
                    borderLeft: `4px solid ${isCorrect ? themeColors.correct : isAnswered ? themeColors.incorrect : themeColors.neutral}`
                  }}
                >
                  {/* QUESTION HEADER */}
                  <div className="question-header">
                    <div className="q-number-badge" style={{ background: themeColors.accentGold }}>
                      Q{qNumber}
                    </div>
                    <span 
                      className="q-difficulty"
                      style={{ 
                        background: `${getDifficultyColor(question.difficulty)}20`,
                        color: getDifficultyColor(question.difficulty)
                      }}
                    >
                      {question.difficulty}
                    </span>
                    {question.skill && (
                      <span 
                        className="q-skill"
                        style={{ 
                          background: `${themeColors.accentGold}20`,
                          color: themeColors.accentGold
                        }}
                      >
                        {question.skill}
                      </span>
                    )}
                    {isAnswered && (
                      <span 
                        className="q-status"
                        style={{ color: isCorrect ? themeColors.correct : themeColors.incorrect }}
                      >
                        {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    )}
                  </div>

                  {/* QUESTION TEXT */}
                  <div className="question-text" style={{ color: themeColors.text }}>
                    <RichText>{question.question_text}</RichText>
                  </div>

                  {/* OPTIONS */}
                  <div className="question-options">
                    {question.options && question.options.map((option, i) => {
                      const isSelected = selectedAnswers[question.id] === option.label
                      const isCorrectOption = option.label === question.correct_answer
                      const shouldShowCorrect = isAnswered && isCorrectOption
                      const shouldShowIncorrect = isSelected && !isCorrectOption

                      return (
                        <button
                          key={i}
                          className={`option ${isSelected ? 'selected' : ''}`}
                          onClick={() => toggleAnswer(question.id, option.label)}
                          style={{
                            background: shouldShowCorrect
                              ? `${themeColors.correct}20`
                              : shouldShowIncorrect
                              ? `${themeColors.incorrect}20`
                              : themeColors.bg,
                            borderColor: shouldShowCorrect
                              ? themeColors.correct
                              : shouldShowIncorrect
                              ? themeColors.incorrect
                              : isSelected
                              ? themeColors.accentGold
                              : themeColors.border,
                            color: themeColors.text
                          }}
                        >
                          <span className="option-label">{option.label}</span>
                          <span className="option-text">
                            <RichText>{option.text}</RichText>
                          </span>
                          {shouldShowCorrect && (
                            <span className="feedback correct">✓</span>
                          )}
                          {shouldShowIncorrect && (
                            <span className="feedback incorrect">✗</span>
                          )}
                        </button>
                      )
                    })}
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="question-actions">
                    {question.hint && (
                      <button
                        className="action-btn hint-btn"
                        onClick={() => toggleHint(question.id)}
                        style={{
                          background: showHints[question.id] ? `${themeColors.accentGold}30` : 'transparent',
                          color: themeColors.accentGold,
                          borderColor: themeColors.accentGold
                        }}
                      >
                        💡 {showHints[question.id] ? 'Hide' : 'Show'} Hint
                      </button>
                    )}
                    {question.explanation && (
                      <button
                        className="action-btn explanation-btn"
                        onClick={() => toggleExplanation(question.id)}
                        style={{
                          background: showExplanations[question.id] ? `${themeColors.neutral}30` : 'transparent',
                          color: themeColors.neutral,
                          borderColor: themeColors.neutral
                        }}
                      >
                        📖 {showExplanations[question.id] ? 'Hide' : 'Show'} Explanation
                      </button>
                    )}
                  </div>

                  {/* HINT BOX */}
                  {showHints[question.id] && question.hint && (
                    <div 
                      className="hint-box"
                      style={{
                        background: `${themeColors.accentGold}10`,
                        borderColor: themeColors.accentGold,
                        color: themeColors.text
                      }}
                    >
                      <strong style={{ color: themeColors.accentGold }}>💡 Hint:</strong>
                      <RichText>{question.hint}</RichText>
                    </div>
                  )}

                  {/* EXPLANATION BOX */}
                  {showExplanations[question.id] && question.explanation && (
                    <div 
                      className="explanation-box"
                      style={{
                        background: `${themeColors.neutral}10`,
                        borderColor: themeColors.neutral,
                        color: themeColors.text
                      }}
                    >
                      <strong style={{ color: themeColors.neutral }}>📖 Explanation:</strong>
                      <div className="explanation-content">
                        <RichText>{question.explanation}</RichText>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="pagination" style={{ borderTop: `1px solid ${themeColors.border}` }}>
              <button
                className="pagination-btn"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  background: page === 1 ? themeColors.bgSecondary : themeColors.accentGold,
                  color: page === 1 ? themeColors.textSecondary : '#000'
                }}
              >
                ← Previous
              </button>
              <div className="page-info" style={{ color: themeColors.text }}>
                <span>Page</span>
                <strong>{page}</strong>
                <span>of</span>
                <strong>{totalPages}</strong>
              </div>
              <button
                className="pagination-btn"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  background: page === totalPages ? themeColors.bgSecondary : themeColors.accentGold,
                  color: page === totalPages ? themeColors.textSecondary : '#000'
                }}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </main>
  )

  // ============================================================================
  // RENDER - COMPLETE COMPONENT
  // ============================================================================

  return (
    <div className={`sat-browser ${themeClass}`} style={{ background: themeColors.bg }}>
      {/* HEADER */}
      <div className="browser-header" style={{ background: themeColors.bgSecondary }}>
        <button
          className="back-btn"
          onClick={onBack}
          style={{ color: themeColors.accentGold }}
        >
          ← Back to Home
        </button>
        <h1 style={{ color: themeColors.text }}>SAT Question Bank</h1>
        <div style={{ width: '40px' }}></div>
      </div>

      {/* CONTAINER */}
      <div className="browser-container">
        {renderFilterSidebar()}
        {renderMainContent()}
      </div>

      {/* MOBILE OVERLAY */}
      {mobileDrawerOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileDrawerOpen(false)}
          style={{ background: 'rgba(0,0,0,0.5)' }}
        ></div>
      )}
    </div>
  )
}
