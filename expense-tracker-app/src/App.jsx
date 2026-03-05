import { useState, useEffect } from 'react'
import './App.css'
import { 
  signInWithGoogle,
  signUpWithEmail,
  signInWithEmail,
  resetPassword,
  signOutUser
} from './firebase'

// Indian Expense Categories with colors for charts
const EXPENSE_CATEGORIES = [
  { id: 'kirana', name: 'Kirana/Groceries', icon: '🛒', color: '#FF6B6B' },
  { id: 'rent', name: 'Rent', icon: '🏠', color: '#4ECDC4' },
  { id: 'electricity', name: 'Electricity Bill', icon: '💡', color: '#FFE66D' },
  { id: 'water', name: 'Water Bill', icon: '💧', color: '#4FC3F7' },
  { id: 'gas', name: 'Gas Cylinder', icon: '🔥', color: '#FF8A65' },
  { id: 'petrol', name: 'Petrol/Diesel', icon: '⛽', color: '#7E57C2' },
  { id: 'auto', name: 'Auto/Cab/Metro', icon: '🚕', color: '#FFD54F' },
  { id: 'recharge', name: 'Mobile Recharge', icon: '📱', color: '#4DB6AC' },
  { id: 'internet', name: 'Internet/WiFi', icon: '📶', color: '#64B5F6' },
  { id: 'medical', name: 'Medical/Health', icon: '💊', color: '#EF5350' },
  { id: 'education', name: 'Education/Fees', icon: '📚', color: '#9575CD' },
  { id: 'emi', name: 'EMI/Loan', icon: '🏦', color: '#A1887F' },
  { id: 'insurance', name: 'Insurance', icon: '🛡️', color: '#90A4AE' },
  { id: 'food', name: 'Food/Dining Out', icon: '🍽️', color: '#FF7043' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#F06292' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#BA68C8' },
  { id: 'other', name: 'Other', icon: '📋', color: '#78909C' }
]

// Income Categories with colors
const INCOME_CATEGORIES = [
  { id: 'salary', name: 'Salary', icon: '💰', color: '#66BB6A' },
  { id: 'business', name: 'Business Income', icon: '🏪', color: '#26A69A' },
  { id: 'freelance', name: 'Freelance', icon: '💻', color: '#42A5F5' },
  { id: 'interest', name: 'Interest/FD', icon: '🏦', color: '#7E57C2' },
  { id: 'rental', name: 'Rental Income', icon: '🏠', color: '#EC407A' },
  { id: 'dividend', name: 'Dividend', icon: '📈', color: '#26C6DA' },
  { id: 'gift', name: 'Gift/Bonus', icon: '🎁', color: '#FFCA28' },
  { id: 'refund', name: 'Refund', icon: '↩️', color: '#8D6E63' },
  { id: 'other', name: 'Other Income', icon: '📋', color: '#78909C' }
]

// Payment Modes popular in India
const PAYMENT_MODES = [
  { id: 'cash', name: 'Cash', icon: '💵' },
  { id: 'upi', name: 'UPI (GPay/PhonePe/Paytm)', icon: '📲' },
  { id: 'debit', name: 'Debit Card', icon: '💳' },
  { id: 'credit', name: 'Credit Card', icon: '💳' },
  { id: 'netbanking', name: 'Net Banking', icon: '🏛️' },
  { id: 'wallet', name: 'Wallet', icon: '👛' }
]

// Recurring Frequency Options
const FREQUENCY_OPTIONS = [
  { id: 'monthly', name: 'Monthly', days: 30 },
  { id: 'quarterly', name: 'Quarterly', days: 90 },
  { id: 'yearly', name: 'Yearly', days: 365 }
]

function App() {
  // Authentication state
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [authStep, setAuthStep] = useState('input') // 'input', 'otp', 'name'
  const [authMethod, setAuthMethod] = useState('mobile') // 'mobile', 'email', 'google'
  const [authError, setAuthError] = useState('')
  const [authSuccess, setAuthSuccess] = useState('')
  
  // Auth form state
  const [authInput, setAuthInput] = useState('') // email or phone
  const [otpCode, setOtpCode] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('') // for phone demo OTP
  const [otpTimer, setOtpTimer] = useState(0)
  const [userName, setUserName] = useState('')
  const [isNewUser, setIsNewUser] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  // Email auth specific
  const [emailPassword, setEmailPassword] = useState('')
  const [emailMode, setEmailMode] = useState('login') // 'login' or 'signup'
  const [showForgotPassword, setShowForgotPassword] = useState(false)
  
  // Theme state
  const [darkMode, setDarkMode] = useState(false)
  
  // Active tab state
  const [activeTab, setActiveTab] = useState('dashboard')
  
  // Sidebar collapsed state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  
  // Real-time clock state
  const [currentTime, setCurrentTime] = useState(new Date())
  
  // Array state to store transactions
  const [expenses, setExpenses] = useState([])
  const [incomes, setIncomes] = useState([])
  const [recurringExpenses, setRecurringExpenses] = useState([])
  
  // Budget state
  const [monthlyBudget, setMonthlyBudget] = useState(0)
  const [budgetInput, setBudgetInput] = useState('')
  
  // Income goal state
  const [incomeGoal, setIncomeGoal] = useState(0)
  const [incomeGoalInput, setIncomeGoalInput] = useState('')
  
  // Expense form state
  const [expenseName, setExpenseName] = useState('')
  const [expenseAmount, setExpenseAmount] = useState('')
  const [expenseCategory, setExpenseCategory] = useState('kirana')
  const [expensePaymentMode, setExpensePaymentMode] = useState('cash')
  const [expenseDate, setExpenseDate] = useState(new Date().toISOString().split('T')[0])
  
  // Income form state
  const [incomeName, setIncomeName] = useState('')
  const [incomeAmount, setIncomeAmount] = useState('')
  const [incomeCategory, setIncomeCategory] = useState('salary')
  const [incomeDate, setIncomeDate] = useState(new Date().toISOString().split('T')[0])
  
  // Recurring expense form state
  const [recurringName, setRecurringName] = useState('')
  const [recurringAmount, setRecurringAmount] = useState('')
  const [recurringCategory, setRecurringCategory] = useState('rent')
  const [recurringFrequency, setRecurringFrequency] = useState('monthly')
  const [recurringStartDate, setRecurringStartDate] = useState(new Date().toISOString().split('T')[0])
  
  // Edit profile state
  const [editingProfile, setEditingProfile] = useState(false)
  const [editProfileName, setEditProfileName] = useState('')
  
  // Analytics sub-tab
  const [analyticsTab, setAnalyticsTab] = useState('overview')
  
  // Filter state
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterPaymentMode, setFilterPaymentMode] = useState('all')
  const [filterMonth, setFilterMonth] = useState('all')
  const [dateRange, setDateRange] = useState({ start: '', end: '' })

  // Check for existing session on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('digitalKhataUser')
    if (savedUser) {
      const user = JSON.parse(savedUser)
      setCurrentUser(user)
      setIsLoggedIn(true)
      // Load user's data
      const userKey = user.email || user.phone
      const userData = localStorage.getItem(`digitalKhataData_${userKey}`)
      if (userData) {
        const data = JSON.parse(userData)
        setExpenses(data.expenses || [])
        setIncomes(data.incomes || [])
        setRecurringExpenses(data.recurringExpenses || [])
        setMonthlyBudget(data.monthlyBudget || 0)
        setIncomeGoal(data.incomeGoal || 0)
      }
    }
  }, [])

  // Save user data whenever it changes
  useEffect(() => {
    if (isLoggedIn && currentUser) {
      const userData = {
        expenses,
        incomes,
        recurringExpenses,
        monthlyBudget,
        incomeGoal
      }
      const userKey = currentUser.email || currentUser.phone
      localStorage.setItem(`digitalKhataData_${userKey}`, JSON.stringify(userData))
    }
  }, [expenses, incomes, recurringExpenses, monthlyBudget, incomeGoal, isLoggedIn, currentUser])

  // OTP Timer countdown
  useEffect(() => {
    if (otpTimer > 0) {
      const interval = setInterval(() => {
        setOtpTimer(prev => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [otpTimer])

  // Real-time clock effect
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  // Apply theme to body
  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode)
  }, [darkMode])

  // Generate 6-digit OTP (for phone demo)
  const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString()
  }

  // ============ GOOGLE SIGN-IN (Real Firebase) ============
  const handleGoogleSignIn = async () => {
    setIsLoading(true)
    setAuthError('')
    setAuthSuccess('')
    
    const result = await signInWithGoogle()
    
    if (result.success) {
      const { email, name } = result.user
      
      const existingUsers = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
      let existingUser = existingUsers.find(u => u.email === email.toLowerCase())
      
      if (existingUser) {
        loginUser(existingUser)
      } else {
        const newUser = {
          id: Date.now(),
          name: name || 'User',
          email: email.toLowerCase(),
          phone: '',
          createdAt: new Date().toISOString()
        }
        existingUsers.push(newUser)
        localStorage.setItem('digitalKhataUsers', JSON.stringify(existingUsers))
        loginUser(newUser)
      }
    } else {
      setAuthError(result.message)
    }
    
    setIsLoading(false)
  }

  // ============ EMAIL + PASSWORD (Real Firebase) ============
  const handleEmailAuth = async (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSuccess('')
    setIsLoading(true)

    const email = authInput.trim().toLowerCase()
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAuthError('Please enter a valid email address')
      setIsLoading(false)
      return
    }

    if (emailPassword.length < 6) {
      setAuthError('Password must be at least 6 characters')
      setIsLoading(false)
      return
    }

    if (emailMode === 'signup') {
      // Sign Up
      const result = await signUpWithEmail(email, emailPassword)
      
      if (result.success) {
        // Create local user
        const existingUsers = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
        setIsNewUser(true)
        setAuthStep('name')
        setAuthSuccess('Account created! Verification email sent. Please enter your name.')
      } else {
        setAuthError(result.message)
      }
    } else {
      // Login
      const result = await signInWithEmail(email, emailPassword)
      
      if (result.success) {
        const existingUsers = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
        const existingUser = existingUsers.find(u => u.email === email)
        
        if (existingUser) {
          loginUser(existingUser)
        } else {
          // User exists in Firebase but not locally - ask for name
          setIsNewUser(true)
          setAuthStep('name')
          setAuthSuccess('Welcome! Please enter your name.')
        }
      } else {
        setAuthError(result.message)
      }
    }
    
    setIsLoading(false)
  }

  // Forgot Password Handler
  const handleForgotPassword = async () => {
    const email = authInput.trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setAuthError('Enter your email address first, then click Forgot Password')
      return
    }
    setIsLoading(true)
    const result = await resetPassword(email)
    if (result.success) {
      setAuthSuccess(result.message)
      setAuthError('')
    } else {
      setAuthError(result.message)
    }
    setIsLoading(false)
    setShowForgotPassword(false)
  }

  // ============ PHONE OTP (Demo/Simulated) ============
  const handleSendOtp = (e) => {
    e.preventDefault()
    setAuthError('')
    setAuthSuccess('')

    const input = authInput.trim()

    if (!/^[6-9]\d{9}$/.test(input)) {
      setAuthError('Please enter a valid 10-digit Indian mobile number')
      return
    }

    // Check if user exists
    const existingUsers = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
    const existingUser = existingUsers.find(u => u.phone === input)
    setIsNewUser(!existingUser)

    // Generate and "send" OTP (demo mode)
    const otp = generateOTP()
    setGeneratedOtp(otp)
    setOtpTimer(60)
    setAuthStep('otp')
    setAuthSuccess(`OTP sent! Demo OTP: ${otp}`)
  }

  // Verify Phone OTP (demo)
  const handleVerifyOtp = (e) => {
    e.preventDefault()
    setAuthError('')

    if (otpCode.length !== 6) {
      setAuthError('Please enter 6-digit OTP')
      return
    }

    if (otpTimer <= 0) {
      setAuthError('OTP expired! Please request a new one')
      return
    }

    if (otpCode !== generatedOtp) {
      setAuthError('Invalid OTP. Please try again')
      return
    }

    if (isNewUser) {
      setAuthStep('name')
      setAuthSuccess('OTP verified! Please enter your name')
    } else {
      loginUser()
    }
  }

  // Resend OTP (demo)
  const handleResendOtp = () => {
    const otp = generateOTP()
    setGeneratedOtp(otp)
    setOtpTimer(60)
    setOtpCode('')
    setAuthError('')
    setAuthSuccess(`New OTP sent! Demo OTP: ${otp}`)
  }

  // Complete registration for new user
  const handleCompleteName = (e) => {
    e.preventDefault()
    setAuthError('')

    if (!userName.trim() || userName.trim().length < 2) {
      setAuthError('Please enter your full name (at least 2 characters)')
      return
    }

    // Create new user
    const existingUsers = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
    const newUser = {
      id: Date.now(),
      name: userName.trim(),
      email: authMethod === 'email' ? authInput.toLowerCase().trim() : '',
      phone: authMethod === 'mobile' ? authInput.trim() : '',
      createdAt: new Date().toISOString()
    }

    existingUsers.push(newUser)
    localStorage.setItem('digitalKhataUsers', JSON.stringify(existingUsers))

    // Auto login
    loginUser(newUser)
  }

  // Login user (existing or after registration)
  const loginUser = (userOverride = null) => {
    const existingUsers = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
    
    let user = userOverride
    if (!user) {
      user = existingUsers.find(u => 
        authMethod === 'mobile' ? u.phone === authInput.trim() : u.email === authInput.toLowerCase().trim()
      )
    }

    if (!user) {
      setAuthError('User not found')
      return
    }

    // Login successful
    const userSession = { 
      id: user.id, 
      name: user.name, 
      email: user.email, 
      phone: user.phone 
    }
    localStorage.setItem('digitalKhataUser', JSON.stringify(userSession))
    setCurrentUser(userSession)
    setIsLoggedIn(true)

    // Load user's data
    const userKey = user.email || user.phone
    const userData = localStorage.getItem(`digitalKhataData_${userKey}`)
    if (userData) {
      const data = JSON.parse(userData)
      setExpenses(data.expenses || [])
      setIncomes(data.incomes || [])
      setRecurringExpenses(data.recurringExpenses || [])
      setMonthlyBudget(data.monthlyBudget || 0)
      setIncomeGoal(data.incomeGoal || 0)
    } else {
      setExpenses([])
      setIncomes([])
      setRecurringExpenses([])
      setMonthlyBudget(0)
      setIncomeGoal(0)
    }

    // Reset auth state
    resetAuthState()
  }

  // Reset auth state
  const resetAuthState = () => {
    setAuthInput('')
    setOtpCode('')
    setGeneratedOtp('')
    setUserName('')
    setOtpTimer(0)
    setAuthStep('input')
    setAuthError('')
    setAuthSuccess('')
    setIsNewUser(false)
    setIsLoading(false)
    setEmailPassword('')
    setEmailMode('login')
    setShowForgotPassword(false)
  }

  // Handle Logout
  const handleLogout = async () => {
    await signOutUser()
    localStorage.removeItem('digitalKhataUser')
    setCurrentUser(null)
    setIsLoggedIn(false)
    setExpenses([])
    setIncomes([])
    setRecurringExpenses([])
    setMonthlyBudget(0)
    setIncomeGoal(0)
    setActiveTab('dashboard')
    resetAuthState()
  }

  // Get current month for budget tracking
  const getCurrentMonth = () => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }

  // Get current week start and end
  const getCurrentWeekDates = () => {
    const now = new Date()
    const dayOfWeek = now.getDay()
    const start = new Date(now)
    start.setDate(now.getDate() - dayOfWeek)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return { start, end }
  }

  // Format time for display
  const formatTime = (date) => {
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    })
  }

  // Format full date for display
  const formatFullDate = (date) => {
    return date.toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  // Add expense function
  const addExpense = (e) => {
    e.preventDefault()
    
    if (!expenseName.trim() || !expenseAmount || parseFloat(expenseAmount) <= 0) {
      alert('Please enter valid expense details')
      return
    }

    const category = EXPENSE_CATEGORIES.find(c => c.id === expenseCategory)
    const paymentMode = PAYMENT_MODES.find(p => p.id === expensePaymentMode)

    const newExpense = {
      id: Date.now(),
      name: expenseName.trim(),
      amount: parseFloat(expenseAmount),
      category: category,
      paymentMode: paymentMode,
      date: expenseDate,
      month: expenseDate.substring(0, 7),
      timestamp: new Date().toISOString()
    }

    setExpenses([...expenses, newExpense])
    
    // Clear form
    setExpenseName('')
    setExpenseAmount('')
    setExpenseCategory('kirana')
    setExpensePaymentMode('cash')
    setExpenseDate(new Date().toISOString().split('T')[0])
  }

  // Add income function
  const addIncome = (e) => {
    e.preventDefault()
    
    if (!incomeName.trim() || !incomeAmount || parseFloat(incomeAmount) <= 0) {
      alert('Please enter valid income details')
      return
    }

    const category = INCOME_CATEGORIES.find(c => c.id === incomeCategory)

    const newIncome = {
      id: Date.now(),
      name: incomeName.trim(),
      amount: parseFloat(incomeAmount),
      category: category,
      date: incomeDate,
      month: incomeDate.substring(0, 7),
      timestamp: new Date().toISOString()
    }

    setIncomes([...incomes, newIncome])
    
    // Clear form
    setIncomeName('')
    setIncomeAmount('')
    setIncomeCategory('salary')
    setIncomeDate(new Date().toISOString().split('T')[0])
  }

  // Delete functions
  const deleteExpense = (id) => {
    setExpenses(expenses.filter(expense => expense.id !== id))
  }

  const deleteIncome = (id) => {
    setIncomes(incomes.filter(income => income.id !== id))
  }

  const deleteRecurring = (id) => {
    setRecurringExpenses(recurringExpenses.filter(r => r.id !== id))
  }

  const toggleRecurring = (id) => {
    setRecurringExpenses(recurringExpenses.map(r => 
      r.id === id ? {...r, isActive: !r.isActive} : r
    ))
  }

  // Add recurring expense
  const addRecurringExpense = (e) => {
    e.preventDefault()
    
    if (!recurringName.trim() || !recurringAmount || parseFloat(recurringAmount) <= 0) {
      alert('Please enter valid recurring expense details')
      return
    }

    const newRecurring = {
      id: Date.now(),
      name: recurringName.trim(),
      amount: parseFloat(recurringAmount),
      categoryId: recurringCategory,
      frequency: recurringFrequency,
      startDate: recurringStartDate,
      nextDate: recurringStartDate,
      isActive: true
    }

    setRecurringExpenses([...recurringExpenses, newRecurring])
    
    // Clear form
    setRecurringName('')
    setRecurringAmount('')
    setRecurringCategory('rent')
    setRecurringFrequency('monthly')
    setRecurringStartDate(new Date().toISOString().split('T')[0])
  }

  // Set budget function
  const setBudget = (e) => {
    e.preventDefault()
    if (budgetInput && parseFloat(budgetInput) > 0) {
      setMonthlyBudget(parseFloat(budgetInput))
      setBudgetInput('')
    }
  }

  // Set income goal function
  const setGoal = (e) => {
    e.preventDefault()
    if (incomeGoalInput && parseFloat(incomeGoalInput) > 0) {
      setIncomeGoal(parseFloat(incomeGoalInput))
      setIncomeGoalInput('')
    }
  }

  // Calculation functions
  const calculateTotalExpenses = () => {
    return expenses.reduce((total, expense) => total + expense.amount, 0)
  }

  const calculateTotalIncome = () => {
    return incomes.reduce((total, income) => total + income.amount, 0)
  }

  const calculateCurrentMonthExpenses = () => {
    const currentMonth = getCurrentMonth()
    return expenses
      .filter(expense => expense.month === currentMonth)
      .reduce((total, expense) => total + expense.amount, 0)
  }

  const calculateCurrentMonthIncome = () => {
    const currentMonth = getCurrentMonth()
    return incomes
      .filter(income => income.month === currentMonth)
      .reduce((total, income) => total + income.amount, 0)
  }

  const calculateTodayExpenses = () => {
    const today = new Date().toISOString().split('T')[0]
    return expenses
      .filter(expense => expense.date === today)
      .reduce((total, expense) => total + expense.amount, 0)
  }

  const calculateTodayIncome = () => {
    const today = new Date().toISOString().split('T')[0]
    return incomes
      .filter(income => income.date === today)
      .reduce((total, income) => total + income.amount, 0)
  }

  const calculateWeekExpenses = () => {
    const { start, end } = getCurrentWeekDates()
    return expenses
      .filter(expense => {
        const date = new Date(expense.date)
        return date >= start && date <= end
      })
      .reduce((total, expense) => total + expense.amount, 0)
  }

  const calculateWeekIncome = () => {
    const { start, end } = getCurrentWeekDates()
    return incomes
      .filter(income => {
        const date = new Date(income.date)
        return date >= start && date <= end
      })
      .reduce((total, income) => total + income.amount, 0)
  }

  const calculateBalance = () => {
    return calculateTotalIncome() - calculateTotalExpenses()
  }

  const calculateSavingsRate = () => {
    const totalIncome = calculateTotalIncome()
    if (totalIncome === 0) return 0
    const savings = calculateBalance()
    return ((savings / totalIncome) * 100).toFixed(1)
  }

  const getBudgetStatus = () => {
    const spent = calculateCurrentMonthExpenses()
    const remaining = monthlyBudget - spent
    const percentage = monthlyBudget > 0 ? (spent / monthlyBudget) * 100 : 0
    return { spent, remaining, percentage }
  }

  const getIncomeGoalStatus = () => {
    const earned = calculateCurrentMonthIncome()
    const remaining = incomeGoal - earned
    const percentage = incomeGoal > 0 ? (earned / incomeGoal) * 100 : 0
    return { earned, remaining, percentage }
  }

  // Get category-wise expenses with percentages for pie chart
  const getCategoryWiseExpenses = () => {
    const categoryTotals = {}
    expenses.forEach(expense => {
      const catId = expense.category.id
      if (!categoryTotals[catId]) {
        categoryTotals[catId] = {
          ...expense.category,
          total: 0,
          count: 0
        }
      }
      categoryTotals[catId].total += expense.amount
      categoryTotals[catId].count++
    })

    const total = calculateTotalExpenses()
    return Object.values(categoryTotals)
      .map(cat => ({
        ...cat,
        percentage: total > 0 ? ((cat.total / total) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.total - a.total)
  }

  // Get category-wise income
  const getCategoryWiseIncome = () => {
    const categoryTotals = {}
    incomes.forEach(income => {
      const catId = income.category.id
      if (!categoryTotals[catId]) {
        categoryTotals[catId] = {
          ...income.category,
          total: 0,
          count: 0
        }
      }
      categoryTotals[catId].total += income.amount
      categoryTotals[catId].count++
    })

    const total = calculateTotalIncome()
    return Object.values(categoryTotals)
      .map(cat => ({
        ...cat,
        percentage: total > 0 ? ((cat.total / total) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.total - a.total)
  }

  // Generate gradient for pie chart
  const generatePieGradient = (categories) => {
    if (categories.length === 0) return 'conic-gradient(#e0e0e0 0deg 360deg)'
    
    let gradient = 'conic-gradient('
    let currentAngle = 0
    
    categories.forEach((cat, index) => {
      const angle = (parseFloat(cat.percentage) / 100) * 360
      gradient += `${cat.color} ${currentAngle}deg ${currentAngle + angle}deg`
      currentAngle += angle
      if (index < categories.length - 1) gradient += ', '
    })
    
    gradient += ')'
    return gradient
  }

  // Get payment mode wise data
  const getPaymentModeData = () => {
    const modeData = {}
    expenses.forEach(expense => {
      const modeId = expense.paymentMode.id
      if (!modeData[modeId]) {
        modeData[modeId] = {
          ...expense.paymentMode,
          total: 0,
          count: 0
        }
      }
      modeData[modeId].total += expense.amount
      modeData[modeId].count++
    })

    const total = calculateTotalExpenses()
    return Object.values(modeData)
      .map(mode => ({
        ...mode,
        percentage: total > 0 ? ((mode.total / total) * 100).toFixed(1) : 0
      }))
      .sort((a, b) => b.total - a.total)
  }

  // Get recurring totals
  const getRecurringTotals = () => {
    const active = recurringExpenses.filter(r => r.isActive)
    const monthly = active.reduce((total, r) => {
      if (r.frequency === 'monthly') return total + r.amount
      if (r.frequency === 'quarterly') return total + (r.amount / 3)
      if (r.frequency === 'yearly') return total + (r.amount / 12)
      return total
    }, 0)
    return { monthly, yearly: monthly * 12 }
  }

  // Calculate next due date for a recurring expense
  const calculateNextDate = (startDate, frequency) => {
    if (!startDate) return 'N/A'
    const start = new Date(startDate)
    const now = new Date()
    let next = new Date(start)
    
    while (next <= now) {
      if (frequency === 'monthly') next.setMonth(next.getMonth() + 1)
      else if (frequency === 'quarterly') next.setMonth(next.getMonth() + 3)
      else if (frequency === 'yearly') next.setFullYear(next.getFullYear() + 1)
      else break
    }
    return next.toISOString().split('T')[0]
  }

  // Edit profile name handler
  const handleEditProfile = () => {
    if (!editProfileName.trim()) return
    const updatedUser = { ...currentUser, name: editProfileName.trim() }
    setCurrentUser(updatedUser)
    localStorage.setItem('digitalKhataUser', JSON.stringify(updatedUser))
    // Update in users list
    const users = JSON.parse(localStorage.getItem('digitalKhataUsers') || '[]')
    const idx = users.findIndex(u => (u.email && u.email === updatedUser.email) || (u.phone && u.phone === updatedUser.phone))
    if (idx !== -1) {
      users[idx].name = editProfileName.trim()
      localStorage.setItem('digitalKhataUsers', JSON.stringify(users))
    }
    setEditingProfile(false)
  }

  // ---- Advanced Analytics Helper Functions ----

  // Get monthly totals for trend chart (last 6 months)
  const getMonthlyTrend = () => {
    const months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const label = d.toLocaleDateString('en-IN', { month: 'short' })
      const expTotal = expenses.filter(e => e.month === key).reduce((s, e) => s + e.amount, 0)
      const incTotal = incomes.filter(inc => inc.month === key).reduce((s, inc) => s + inc.amount, 0)
      months.push({ key, label, expense: expTotal, income: incTotal, savings: incTotal - expTotal })
    }
    return months
  }

  // Get daily spending for current month (for sparkline)
  const getDailySpending = () => {
    const now = new Date()
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
    const currentMonth = getCurrentMonth()
    const days = []
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentMonth}-${String(d).padStart(2, '0')}`
      const total = expenses.filter(e => e.date === dateStr).reduce((s, e) => s + e.amount, 0)
      days.push({ day: d, total })
    }
    return days
  }

  // Get spending by day of week
  const getSpendingByDayOfWeek = () => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const dayTotals = [0, 0, 0, 0, 0, 0, 0]
    const dayCounts = [0, 0, 0, 0, 0, 0, 0]
    expenses.forEach(e => {
      const day = new Date(e.date).getDay()
      dayTotals[day] += e.amount
      dayCounts[day]++
    })
    return dayNames.map((name, i) => ({
      name,
      total: dayTotals[i],
      avg: dayCounts[i] > 0 ? Math.round(dayTotals[i] / dayCounts[i]) : 0,
      count: dayCounts[i]
    }))
  }

  // Get top 5 expenses
  const getTopExpenses = () => {
    return [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5)
  }

  // Get expense vs income ratio by month
  const getMonthlyRatios = () => {
    const trend = getMonthlyTrend()
    return trend.map(m => ({
      ...m,
      ratio: m.income > 0 ? ((m.expense / m.income) * 100).toFixed(0) : 0
    }))
  }

  // Export functions
  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Name', 'Category', 'Amount', 'Payment Mode']
    const allTransactions = [
      ...expenses.map(e => ({
        date: e.date,
        type: 'Expense',
        name: e.name,
        category: e.category.name,
        amount: -e.amount,
        paymentMode: e.paymentMode.name
      })),
      ...incomes.map(i => ({
        date: i.date,
        type: 'Income',
        name: i.name,
        category: i.category.name,
        amount: i.amount,
        paymentMode: '-'
      }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date))

    const csv = [
      headers.join(','),
      ...allTransactions.map(t => 
        `${t.date},${t.type},${t.name},${t.category},${t.amount},${t.paymentMode}`
      )
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `digital-khata-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const exportToJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      expenses,
      incomes,
      recurringExpenses,
      monthlyBudget,
      incomeGoal,
      summary: {
        totalIncome: calculateTotalIncome(),
        totalExpenses: calculateTotalExpenses(),
        balance: calculateBalance()
      }
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `digital-khata-${new Date().toISOString().split('T')[0]}.json`
    a.click()
  }

  // Get filtered transactions
  const getFilteredExpenses = () => {
    return expenses.filter(expense => {
      if (filterCategory !== 'all' && expense.category.id !== filterCategory) return false
      if (filterPaymentMode !== 'all' && expense.paymentMode.id !== filterPaymentMode) return false
      if (filterMonth !== 'all' && expense.month !== filterMonth) return false
      if (dateRange.start && expense.date < dateRange.start) return false
      if (dateRange.end && expense.date > dateRange.end) return false
      return true
    }).sort((a, b) => new Date(b.date) - new Date(a.date))
  }

  // Get recent transactions (combined)
  const getRecentTransactions = () => {
    const allTransactions = [
      ...expenses.map(e => ({ ...e, type: 'expense' })),
      ...incomes.map(i => ({ ...i, type: 'income' }))
    ]
    return allTransactions
      .sort((a, b) => new Date(b.timestamp || b.date) - new Date(a.timestamp || a.date))
      .slice(0, 10)
  }

  // Get unique months from expenses
  const getUniqueMonths = () => {
    const expenseMonths = expenses.map(e => e.month)
    const incomeMonths = incomes.map(i => i.month)
    const months = [...new Set([...expenseMonths, ...incomeMonths])]
    return months.sort().reverse()
  }

  // Format currency in Indian style (with commas)
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Format date in Indian style
  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  const budgetStatus = getBudgetStatus()
  const incomeGoalStatus = getIncomeGoalStatus()
  const categoryExpenses = getCategoryWiseExpenses()
  const categoryIncome = getCategoryWiseIncome()
  const recurringTotals = getRecurringTotals()

  // If not logged in, show auth pages
  if (!isLoggedIn) {
    return (
      <div className="auth-wrapper">
        <div className="auth-container">
          {/* Auth Header */}
          <div className="auth-header">
            <div className="auth-logo">
              <span className="auth-logo-icon">💰</span>
              <h1>Digital Khata</h1>
            </div>
            <p className="auth-tagline">Your Personal Expense Tracker</p>
            <div className="auth-india-flag">
              <span className="flag-saffron"></span>
              <span className="flag-white"></span>
              <span className="flag-green"></span>
            </div>
          </div>

          {/* Auth Method Toggle */}
          {authStep === 'input' && (
            <div className="auth-method-toggle">
              <button 
                className={`method-btn ${authMethod === 'mobile' ? 'active' : ''}`}
                onClick={() => { setAuthMethod('mobile'); setAuthInput(''); setAuthError(''); setAuthSuccess(''); setEmailPassword(''); setShowForgotPassword(false); }}
              >
                📱 Mobile
              </button>
              <button 
                className={`method-btn ${authMethod === 'email' ? 'active' : ''}`}
                onClick={() => { setAuthMethod('email'); setAuthInput(''); setAuthError(''); setAuthSuccess(''); setEmailPassword(''); setShowForgotPassword(false); }}
              >
                📧 Email
              </button>
            </div>
          )}

          {/* Step Indicator */}
          <div className="auth-steps">
            <div className={`step ${authStep === 'input' ? 'active' : authStep !== 'input' ? 'done' : ''}`}>
              <span className="step-num">1</span>
              <span className="step-label">{authMethod === 'mobile' ? 'Mobile' : 'Email'}</span>
            </div>
            <div className="step-line"></div>
            <div className={`step ${authStep === 'otp' ? 'active' : authStep === 'name' ? 'done' : ''}`}>
              <span className="step-num">2</span>
              <span className="step-label">{authMethod === 'mobile' ? 'Verify OTP' : 'Verify'}</span>
            </div>
            <div className="step-line"></div>
            <div className={`step ${authStep === 'name' ? 'active' : ''}`}>
              <span className="step-num">3</span>
              <span className="step-label">Done</span>
            </div>
          </div>

          {/* Error/Success Messages */}
          {authError && <div className="auth-error">{authError}</div>}
          {authSuccess && <div className="auth-success">{authSuccess}</div>}

          {/* Step 1: Input - Mobile OTP (Demo) */}
          {authStep === 'input' && authMethod === 'mobile' && (
            <form onSubmit={handleSendOtp} className="auth-form">
              <div className="auth-form-group">
                <label>📱 Mobile Number</label>
                <div className="phone-input">
                  <span className="country-code">+91</span>
                  <input 
                    type="tel" 
                    placeholder="Enter 10-digit mobile number"
                    value={authInput}
                    onChange={(e) => setAuthInput(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    maxLength="10"
                    autoFocus
                    required
                  />
                </div>
                <span className="input-hint">📌 Demo mode — OTP will be shown on screen</span>
              </div>
              <button type="submit" className="auth-submit-btn" disabled={isLoading}>
                {isLoading ? '⏳ Sending...' : '📤 Send OTP'}
              </button>
              
              {/* Divider */}
              <div className="auth-divider">
                <span>or continue with</span>
              </div>
              
              {/* Google Sign-In Button */}
              <button 
                type="button" 
                className="google-signin-btn" 
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google
              </button>
              
              <p className="auth-info">
                🔒 Passwordless login with OTP
              </p>
            </form>
          )}

          {/* Step 1: Input - Email + Password (Real Firebase) */}
          {authStep === 'input' && authMethod === 'email' && !showForgotPassword && (
            <form onSubmit={handleEmailAuth} className="auth-form">
              <div className="email-mode-toggle">
                <button 
                  type="button"
                  className={`email-mode-btn ${emailMode === 'login' ? 'active' : ''}`}
                  onClick={() => { setEmailMode('login'); setAuthError(''); setAuthSuccess(''); }}
                >
                  🔑 Login
                </button>
                <button 
                  type="button"
                  className={`email-mode-btn ${emailMode === 'signup' ? 'active' : ''}`}
                  onClick={() => { setEmailMode('signup'); setAuthError(''); setAuthSuccess(''); }}
                >
                  ✨ Sign Up
                </button>
              </div>

              <div className="auth-form-group">
                <label>📧 Email Address</label>
                <input 
                  type="email" 
                  placeholder="Enter your email address"
                  value={authInput}
                  onChange={(e) => setAuthInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="auth-form-group">
                <label>🔒 Password</label>
                <input 
                  type="password" 
                  placeholder={emailMode === 'signup' ? 'Create a password (min 6 chars)' : 'Enter your password'}
                  value={emailPassword}
                  onChange={(e) => setEmailPassword(e.target.value)}
                  minLength="6"
                  required
                />
              </div>

              {emailMode === 'login' && (
                <button 
                  type="button" 
                  className="btn-forgot-password"
                  onClick={() => { setShowForgotPassword(true); setAuthError(''); setAuthSuccess(''); }}
                >
                  Forgot password?
                </button>
              )}

              <button type="submit" className="auth-submit-btn" disabled={isLoading}>
                {isLoading ? '⏳ Please wait...' : (emailMode === 'signup' ? '✨ Create Account' : '🔑 Login')}
              </button>
              
              {/* Divider */}
              <div className="auth-divider">
                <span>or continue with</span>
              </div>
              
              {/* Google Sign-In Button */}
              <button 
                type="button" 
                className="google-signin-btn" 
                onClick={handleGoogleSignIn}
                disabled={isLoading}
              >
                <svg viewBox="0 0 24 24" width="20" height="20">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Sign in with Google
              </button>
              
              <p className="auth-info">
                {emailMode === 'signup' 
                  ? '📧 A verification email will be sent after signup' 
                  : '🔒 Secure login with Firebase Authentication'}
              </p>
            </form>
          )}

          {/* Forgot Password Form */}
          {authStep === 'input' && authMethod === 'email' && showForgotPassword && (
            <form onSubmit={handleForgotPassword} className="auth-form">
              <div className="forgot-password-header">
                <span className="forgot-icon">🔑</span>
                <h3>Reset Password</h3>
                <p>Enter your email to receive a password reset link</p>
              </div>
              <div className="auth-form-group">
                <label>📧 Email Address</label>
                <input 
                  type="email" 
                  placeholder="Enter your registered email"
                  value={authInput}
                  onChange={(e) => setAuthInput(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <button type="submit" className="auth-submit-btn" disabled={isLoading}>
                {isLoading ? '⏳ Sending...' : '📤 Send Reset Link'}
              </button>
              <button 
                type="button" 
                className="btn-back-to-login"
                onClick={() => { setShowForgotPassword(false); setAuthError(''); setAuthSuccess(''); }}
              >
                ← Back to Login
              </button>
            </form>
          )}

          {/* Step 2: Verify OTP (Phone - Demo) */}
          {authStep === 'otp' && authMethod === 'mobile' && (
            <form onSubmit={handleVerifyOtp} className="auth-form">
              <div className="otp-sent-info">
                <span>OTP sent to</span>
                <strong>+91 {authInput}</strong>
                <button type="button" className="btn-change" onClick={() => { setAuthStep('input'); setOtpCode(''); setAuthError(''); setAuthSuccess(''); setGeneratedOtp(''); }}>
                  Change
                </button>
              </div>
              <div className="auth-form-group">
                <label>🔢 Enter 6-digit OTP</label>
                <input 
                  type="text" 
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength="6"
                  className="otp-input"
                  autoFocus
                  required
                  disabled={isLoading}
                />
                <div className="otp-timer">
                  {otpTimer > 0 ? (
                    <span className="timer-active">⏱️ OTP valid for {otpTimer}s</span>
                  ) : (
                    <span className="timer-expired">❌ OTP expired</span>
                  )}
                </div>
              </div>
              <button type="submit" className="auth-submit-btn" disabled={otpTimer <= 0 || isLoading}>
                {isLoading ? '⏳ Verifying...' : '✅ Verify OTP'}
              </button>
              <div className="resend-section">
                {otpTimer <= 0 ? (
                  <button type="button" className="btn-resend" onClick={handleResendOtp} disabled={isLoading}>
                    {isLoading ? '⏳ Sending...' : '🔄 Resend OTP'}
                  </button>
                ) : (
                  <span className="resend-wait">Resend OTP in {otpTimer}s</span>
                )}
              </div>
            </form>
          )}

          {/* Step 3: Enter Name (for new users) */}
          {authStep === 'name' && (
            <form onSubmit={handleCompleteName} className="auth-form">
              <div className="welcome-new">
                <span className="welcome-emoji">🎉</span>
                <h3>Welcome to Digital Khata!</h3>
                <p>Just one more step to complete your registration</p>
              </div>
              <div className="auth-form-group">
                <label>👤 Your Full Name</label>
                <input 
                  type="text" 
                  placeholder="Enter your full name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <button type="submit" className="auth-submit-btn signup">
                🚀 Start Using Digital Khata
              </button>
            </form>
          )}

          {/* Auth Footer */}
          <div className="auth-footer">
            <p>Digital Khata - Group 6 Microproject</p>
            <p>Client Side Scripting | 2026</p>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="auth-decoration">
          <div className="floating-icon i1">💵</div>
          <div className="floating-icon i2">📊</div>
          <div className="floating-icon i3">💰</div>
          <div className="floating-icon i4">📈</div>
          <div className="floating-icon i5">🏦</div>
          <div className="floating-icon i6">💳</div>
        </div>
      </div>
    )
  }

  return (
    <div className={`app-wrapper ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <span className="logo-icon">💰</span>
            {!sidebarCollapsed && <span className="logo-text">Digital Khata</span>}
          </div>
          <button 
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <nav className="sidebar-nav">
          <button 
            className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <span className="nav-icon">📊</span>
            {!sidebarCollapsed && <span className="nav-text">Dashboard</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'income' ? 'active' : ''}`}
            onClick={() => setActiveTab('income')}
          >
            <span className="nav-icon">💵</span>
            {!sidebarCollapsed && <span className="nav-text">Income</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'expense' ? 'active' : ''}`}
            onClick={() => setActiveTab('expense')}
          >
            <span className="nav-icon">💸</span>
            {!sidebarCollapsed && <span className="nav-text">Expenses</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'recurring' ? 'active' : ''}`}
            onClick={() => setActiveTab('recurring')}
          >
            <span className="nav-icon">🔄</span>
            {!sidebarCollapsed && <span className="nav-text">Recurring</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'charts' ? 'active' : ''}`}
            onClick={() => setActiveTab('charts')}
          >
            <span className="nav-icon">📈</span>
            {!sidebarCollapsed && <span className="nav-text">Analytics</span>}
          </button>
          <button 
            className={`nav-item ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <span className="nav-icon">📜</span>
            {!sidebarCollapsed && <span className="nav-text">History</span>}
          </button>
        </nav>

        <div className="sidebar-footer">
          {/* User Profile */}
          <div className="user-profile-section">
            {!sidebarCollapsed && (
              <>
                {!editingProfile ? (
                  <div className="user-info">
                    <div className="user-avatar">{currentUser?.name?.charAt(0).toUpperCase()}</div>
                    <div className="user-details">
                      <span className="user-name">{currentUser?.name}</span>
                      <span className="user-email">{currentUser?.email}</span>
                    </div>
                    <button 
                      className="btn-edit-profile" 
                      onClick={() => { setEditingProfile(true); setEditProfileName(currentUser?.name || ''); }}
                      title="Edit name"
                    >
                      ✏️
                    </button>
                  </div>
                ) : (
                  <div className="user-info editing">
                    <div className="user-avatar">{(editProfileName || '?').charAt(0).toUpperCase()}</div>
                    <div className="edit-profile-form">
                      <input 
                        type="text"
                        className="edit-profile-input"
                        value={editProfileName}
                        onChange={(e) => setEditProfileName(e.target.value)}
                        placeholder="Your name"
                        autoFocus
                        onKeyDown={(e) => { if (e.key === 'Enter') handleEditProfile(); if (e.key === 'Escape') setEditingProfile(false); }}
                      />
                      <div className="edit-profile-actions">
                        <button className="btn-save-profile" onClick={handleEditProfile}>✓</button>
                        <button className="btn-cancel-profile" onClick={() => setEditingProfile(false)}>✗</button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            {sidebarCollapsed && (
              <div className="user-avatar-small">{currentUser?.name?.charAt(0).toUpperCase()}</div>
            )}
          </div>
          <button 
            className="theme-toggle-sidebar" 
            onClick={() => setDarkMode(!darkMode)}
          >
            <span className="nav-icon">{darkMode ? '☀️' : '🌙'}</span>
            {!sidebarCollapsed && <span className="nav-text">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button 
            className="logout-btn-sidebar" 
            onClick={handleLogout}
          >
            <span className="nav-icon">🚪</span>
            {!sidebarCollapsed && <span className="nav-text">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Top Header */}
        <header className="top-header">
          <div className="header-left">
            <h1 className="page-title">
              {activeTab === 'dashboard' && '📊 Dashboard'}
              {activeTab === 'income' && '💵 Income Management'}
              {activeTab === 'expense' && '💸 Expense Tracking'}
              {activeTab === 'recurring' && '🔄 Recurring Expenses'}
              {activeTab === 'charts' && '📈 Analytics & Reports'}
              {activeTab === 'history' && '📜 Transaction History'}
            </h1>
            <p className="page-subtitle">Expense Tracker for Indians | Group 6</p>
          </div>
          <div className="header-right">
            <div className="datetime-display">
              <div className="time">{formatTime(currentTime)}</div>
              <div className="date">{formatFullDate(currentTime)}</div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="content-area">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <div className="dashboard-grid">
              {/* Quick Stats Row */}
              <div className="stats-row">
                <div className="stat-card balance">
                  <div className="stat-icon">💎</div>
                  <div className="stat-info">
                    <span className="stat-label">Net Balance</span>
                    <span className={`stat-value ${calculateBalance() >= 0 ? 'positive' : 'negative'}`}>
                      {formatCurrency(calculateBalance())}
                    </span>
                  </div>
                </div>
                <div className="stat-card income">
                  <div className="stat-icon">💵</div>
                  <div className="stat-info">
                    <span className="stat-label">Total Income</span>
                    <span className="stat-value">{formatCurrency(calculateTotalIncome())}</span>
                  </div>
                </div>
                <div className="stat-card expense">
                  <div className="stat-icon">💸</div>
                  <div className="stat-info">
                    <span className="stat-label">Total Expenses</span>
                    <span className="stat-value">{formatCurrency(calculateTotalExpenses())}</span>
                  </div>
                </div>
                <div className="stat-card savings">
                  <div className="stat-icon">📈</div>
                  <div className="stat-info">
                    <span className="stat-label">Savings Rate</span>
                    <span className="stat-value">{calculateSavingsRate()}%</span>
                  </div>
                </div>
              </div>

              {/* Time-based Stats */}
              <div className="time-stats-row">
                <div className="time-stat-card today">
                  <h3>📅 Today ({new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})</h3>
                  <div className="time-stat-content">
                    <div className="time-stat-item income">
                      <span className="label">Income</span>
                      <span className="value">{formatCurrency(calculateTodayIncome())}</span>
                    </div>
                    <div className="time-stat-item expense">
                      <span className="label">Spent</span>
                      <span className="value">{formatCurrency(calculateTodayExpenses())}</span>
                    </div>
                    <div className="time-stat-item net">
                      <span className="label">Net</span>
                      <span className={`value ${calculateTodayIncome() - calculateTodayExpenses() >= 0 ? 'positive' : 'negative'}`}>
                        {formatCurrency(calculateTodayIncome() - calculateTodayExpenses())}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="time-stat-card week">
                  <h3>📆 This Week</h3>
                  <div className="time-stat-content">
                    <div className="time-stat-item income">
                      <span className="label">Income</span>
                      <span className="value">{formatCurrency(calculateWeekIncome())}</span>
                    </div>
                    <div className="time-stat-item expense">
                      <span className="label">Spent</span>
                      <span className="value">{formatCurrency(calculateWeekExpenses())}</span>
                    </div>
                    <div className="time-stat-item net">
                      <span className="label">Net</span>
                      <span className={`value ${calculateWeekIncome() - calculateWeekExpenses() >= 0 ? 'positive' : 'negative'}`}>
                        {formatCurrency(calculateWeekIncome() - calculateWeekExpenses())}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="time-stat-card month">
                  <h3>📅 This Month ({currentTime.toLocaleDateString('en-IN', { month: 'long' })})</h3>
                  <div className="time-stat-content">
                    <div className="time-stat-item income">
                      <span className="label">Income</span>
                      <span className="value">{formatCurrency(calculateCurrentMonthIncome())}</span>
                    </div>
                    <div className="time-stat-item expense">
                      <span className="label">Spent</span>
                      <span className="value">{formatCurrency(calculateCurrentMonthExpenses())}</span>
                    </div>
                    <div className="time-stat-item net">
                      <span className="label">Net</span>
                      <span className={`value ${calculateCurrentMonthIncome() - calculateCurrentMonthExpenses() >= 0 ? 'positive' : 'negative'}`}>
                        {formatCurrency(calculateCurrentMonthIncome() - calculateCurrentMonthExpenses())}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Budget & Income Goal Row */}
              <div className="goals-row">
                <div className="goal-card budget-goal">
                  <h3>💰 Monthly Budget</h3>
                  {monthlyBudget > 0 ? (
                    <div className="goal-tracker">
                      <div className="goal-values">
                        <span>Spent: {formatCurrency(budgetStatus.spent)}</span>
                        <span>Budget: {formatCurrency(monthlyBudget)}</span>
                      </div>
                      <div className="goal-bar">
                        <div 
                          className={`goal-progress ${budgetStatus.percentage > 90 ? 'danger' : budgetStatus.percentage > 70 ? 'warning' : ''}`}
                          style={{ width: `${Math.min(budgetStatus.percentage, 100)}%` }}
                        ></div>
                      </div>
                      <div className="goal-info">
                        <span className={budgetStatus.remaining >= 0 ? 'positive' : 'negative'}>
                          {budgetStatus.remaining >= 0 ? `${formatCurrency(budgetStatus.remaining)} remaining` : `${formatCurrency(Math.abs(budgetStatus.remaining))} over budget!`}
                        </span>
                        <span>{budgetStatus.percentage.toFixed(1)}% used</span>
                      </div>
                      <button className="btn-reset-goal" onClick={() => setMonthlyBudget(0)}>Reset Budget</button>
                    </div>
                  ) : (
                    <form onSubmit={setBudget} className="goal-form">
                      <input 
                        type="number" 
                        placeholder="Set monthly budget (₹)"
                        value={budgetInput}
                        onChange={(e) => setBudgetInput(e.target.value)}
                      />
                      <button type="submit">Set Budget</button>
                    </form>
                  )}
                </div>

                <div className="goal-card income-goal">
                  <h3>🎯 Income Goal</h3>
                  {incomeGoal > 0 ? (
                    <div className="goal-tracker">
                      <div className="goal-values">
                        <span>Earned: {formatCurrency(incomeGoalStatus.earned)}</span>
                        <span>Goal: {formatCurrency(incomeGoal)}</span>
                      </div>
                      <div className="goal-bar income">
                        <div 
                          className={`goal-progress ${incomeGoalStatus.percentage >= 100 ? 'success' : ''}`}
                          style={{ width: `${Math.min(incomeGoalStatus.percentage, 100)}%` }}
                        ></div>
                      </div>
                      <div className="goal-info">
                        <span className={incomeGoalStatus.remaining <= 0 ? 'positive' : ''}>
                          {incomeGoalStatus.remaining <= 0 ? `🎉 Goal achieved! +${formatCurrency(Math.abs(incomeGoalStatus.remaining))}` : `${formatCurrency(incomeGoalStatus.remaining)} to go`}
                        </span>
                        <span>{incomeGoalStatus.percentage.toFixed(1)}% achieved</span>
                      </div>
                      <button className="btn-reset-goal" onClick={() => setIncomeGoal(0)}>Reset Goal</button>
                    </div>
                  ) : (
                    <form onSubmit={setGoal} className="goal-form">
                      <input 
                        type="number" 
                        placeholder="Set monthly income goal (₹)"
                        value={incomeGoalInput}
                        onChange={(e) => setIncomeGoalInput(e.target.value)}
                      />
                      <button type="submit">Set Goal</button>
                    </form>
                  )}
                </div>

                <div className="goal-card recurring-info">
                  <h3>🔄 Recurring Expenses</h3>
                  <div className="recurring-summary-dash">
                    <div className="recurring-stat">
                      <span className="label">Monthly</span>
                      <span className="value">{formatCurrency(recurringTotals.monthly)}</span>
                    </div>
                    <div className="recurring-stat">
                      <span className="label">Yearly</span>
                      <span className="value">{formatCurrency(recurringTotals.yearly)}</span>
                    </div>
                    <div className="recurring-stat">
                      <span className="label">Active</span>
                      <span className="value">{recurringExpenses.filter(r => r.isActive).length} items</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="recent-section">
                <h3>📝 Recent Transactions</h3>
                <div className="transactions-list">
                  {getRecentTransactions().length === 0 ? (
                    <div className="no-data">No transactions yet. Start tracking!</div>
                  ) : (
                    getRecentTransactions().map(transaction => (
                      <div key={transaction.id} className={`transaction-row ${transaction.type}`}>
                        <span className="trans-icon">{transaction.category.icon}</span>
                        <div className="trans-details">
                          <span className="trans-name">{transaction.name}</span>
                          <span className="trans-meta">{transaction.category.name} • {formatDate(transaction.date)}</span>
                        </div>
                        <span className={`trans-amount ${transaction.type}`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Export Section */}
              <div className="export-section">
                <h3>📤 Export Data</h3>
                <div className="export-buttons">
                  <button className="export-btn csv" onClick={exportToCSV}>
                    📊 Export CSV
                  </button>
                  <button className="export-btn json" onClick={exportToJSON}>
                    📁 Export JSON
                  </button>
                  <button className="export-btn print" onClick={() => window.print()}>
                    🖨️ Print Report
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Income Tab */}
          {activeTab === 'income' && (
            <div className="income-page">
              <div className="page-grid">
                {/* Income Form */}
                <div className="form-card">
                  <h3>➕ Add Income</h3>
                  <form onSubmit={addIncome} className="transaction-form">
                    <div className="form-group">
                      <label>Income Source</label>
                      <input 
                        type="text" 
                        placeholder="e.g., March Salary, Freelance Project"
                        value={incomeName}
                        onChange={(e) => setIncomeName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Amount (₹)</label>
                        <input 
                          type="number" 
                          placeholder="Enter amount"
                          value={incomeAmount}
                          onChange={(e) => setIncomeAmount(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Date</label>
                        <input 
                          type="date" 
                          value={incomeDate}
                          onChange={(e) => setIncomeDate(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <div className="category-grid">
                        {INCOME_CATEGORIES.map(cat => (
                          <button 
                            type="button"
                            key={cat.id}
                            className={`category-btn ${incomeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setIncomeCategory(cat.id)}
                            style={{ '--cat-color': cat.color }}
                          >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <button type="submit" className="btn-submit income">
                      💵 Add Income
                    </button>
                  </form>
                </div>

                {/* Income Summary */}
                <div className="summary-card income-summary">
                  <h3>📊 Income Overview</h3>
                  <div className="summary-stats">
                    <div className="summary-stat">
                      <span className="label">Total Income</span>
                      <span className="value">{formatCurrency(calculateTotalIncome())}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">This Month</span>
                      <span className="value">{formatCurrency(calculateCurrentMonthIncome())}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Today</span>
                      <span className="value">{formatCurrency(calculateTodayIncome())}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Transactions</span>
                      <span className="value">{incomes.length}</span>
                    </div>
                  </div>

                  {/* Income by Category */}
                  <div className="category-breakdown">
                    <h4>By Category</h4>
                    {categoryIncome.length === 0 ? (
                      <div className="no-data">No income recorded yet</div>
                    ) : (
                      categoryIncome.map(cat => (
                        <div key={cat.id} className="breakdown-item">
                          <span className="cat-icon">{cat.icon}</span>
                          <span className="cat-name">{cat.name}</span>
                          <span className="cat-amount">{formatCurrency(cat.total)}</span>
                          <span className="cat-percent">{cat.percentage}%</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Income List */}
              <div className="transactions-card">
                <h3>💵 Income History</h3>
                <div className="transactions-list">
                  {incomes.length === 0 ? (
                    <div className="no-data">No income recorded yet. Add your first income!</div>
                  ) : (
                    [...incomes].sort((a, b) => new Date(b.date) - new Date(a.date)).map(income => (
                      <div key={income.id} className="transaction-row income">
                        <span className="trans-icon">{income.category.icon}</span>
                        <div className="trans-details">
                          <span className="trans-name">{income.name}</span>
                          <span className="trans-meta">{income.category.name} • {formatDate(income.date)}</span>
                        </div>
                        <span className="trans-amount income">+{formatCurrency(income.amount)}</span>
                        <button className="btn-delete" onClick={() => deleteIncome(income.id)}>🗑️</button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Expense Tab */}
          {activeTab === 'expense' && (
            <div className="expense-page">
              <div className="page-grid">
                {/* Expense Form */}
                <div className="form-card">
                  <h3>➕ Add Expense</h3>
                  <form onSubmit={addExpense} className="transaction-form">
                    <div className="form-group">
                      <label>Expense Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g., Monthly Groceries, Electricity Bill"
                        value={expenseName}
                        onChange={(e) => setExpenseName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Amount (₹)</label>
                        <input 
                          type="number" 
                          placeholder="Enter amount"
                          value={expenseAmount}
                          onChange={(e) => setExpenseAmount(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Date</label>
                        <input 
                          type="date" 
                          value={expenseDate}
                          onChange={(e) => setExpenseDate(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Category</label>
                      <div className="category-grid">
                        {EXPENSE_CATEGORIES.slice(0, 12).map(cat => (
                          <button 
                            type="button"
                            key={cat.id}
                            className={`category-btn ${expenseCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setExpenseCategory(cat.id)}
                            style={{ '--cat-color': cat.color }}
                          >
                            <span>{cat.icon}</span>
                            <span>{cat.name}</span>
                          </button>
                        ))}
                      </div>
                      <select 
                        value={expenseCategory} 
                        onChange={(e) => setExpenseCategory(e.target.value)}
                        className="category-select"
                      >
                        {EXPENSE_CATEGORIES.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Payment Mode</label>
                      <div className="payment-modes">
                        {PAYMENT_MODES.map(mode => (
                          <button 
                            type="button"
                            key={mode.id}
                            className={`payment-btn ${expensePaymentMode === mode.id ? 'active' : ''}`}
                            onClick={() => setExpensePaymentMode(mode.id)}
                          >
                            <span>{mode.icon}</span>
                            <span>{mode.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <button type="submit" className="btn-submit expense">
                      💸 Add Expense
                    </button>
                  </form>
                </div>

                {/* Expense Summary */}
                <div className="summary-card expense-summary">
                  <h3>📊 Expense Overview</h3>
                  <div className="summary-stats">
                    <div className="summary-stat">
                      <span className="label">Total Expenses</span>
                      <span className="value">{formatCurrency(calculateTotalExpenses())}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">This Month</span>
                      <span className="value">{formatCurrency(calculateCurrentMonthExpenses())}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Today</span>
                      <span className="value">{formatCurrency(calculateTodayExpenses())}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Transactions</span>
                      <span className="value">{expenses.length}</span>
                    </div>
                  </div>

                  {/* Expense by Category */}
                  <div className="category-breakdown">
                    <h4>Top Categories</h4>
                    {categoryExpenses.length === 0 ? (
                      <div className="no-data">No expenses recorded yet</div>
                    ) : (
                      categoryExpenses.slice(0, 5).map(cat => (
                        <div key={cat.id} className="breakdown-item">
                          <span className="cat-icon">{cat.icon}</span>
                          <span className="cat-name">{cat.name}</span>
                          <span className="cat-amount">{formatCurrency(cat.total)}</span>
                          <span className="cat-percent">{cat.percentage}%</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Expense List */}
              <div className="transactions-card">
                <h3>💸 Expense History</h3>
                <div className="transactions-list">
                  {expenses.length === 0 ? (
                    <div className="no-data">No expenses recorded yet. Add your first expense!</div>
                  ) : (
                    [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).map(expense => (
                      <div key={expense.id} className="transaction-row expense">
                        <span className="trans-icon">{expense.category.icon}</span>
                        <div className="trans-details">
                          <span className="trans-name">{expense.name}</span>
                          <span className="trans-meta">{expense.category.name} • {expense.paymentMode.name} • {formatDate(expense.date)}</span>
                        </div>
                        <span className="trans-amount expense">-{formatCurrency(expense.amount)}</span>
                        <button className="btn-delete" onClick={() => deleteExpense(expense.id)}>🗑️</button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Recurring Tab */}
          {activeTab === 'recurring' && (
            <div className="recurring-page">
              <div className="page-grid">
                {/* Recurring Form */}
                <div className="form-card">
                  <h3>➕ Add Recurring Expense</h3>
                  <p className="form-subtitle">Track bills and subscriptions that repeat</p>
                  <form onSubmit={addRecurringExpense} className="transaction-form">
                    <div className="form-group">
                      <label>Expense Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g., Netflix, Rent, Insurance"
                        value={recurringName}
                        onChange={(e) => setRecurringName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Amount (₹)</label>
                        <input 
                          type="number" 
                          placeholder="Enter amount"
                          value={recurringAmount}
                          onChange={(e) => setRecurringAmount(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Frequency</label>
                        <select 
                          value={recurringFrequency}
                          onChange={(e) => setRecurringFrequency(e.target.value)}
                        >
                          {FREQUENCY_OPTIONS.map(opt => (
                            <option key={opt.id} value={opt.id}>{opt.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label>Category</label>
                        <select 
                          value={recurringCategory}
                          onChange={(e) => setRecurringCategory(e.target.value)}
                        >
                          {EXPENSE_CATEGORIES.map(cat => (
                            <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-group">
                        <label>📅 Start / Due Date</label>
                        <input 
                          type="date" 
                          value={recurringStartDate}
                          onChange={(e) => setRecurringStartDate(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <button type="submit" className="btn-submit recurring">
                      🔄 Add Recurring
                    </button>
                  </form>
                </div>

                {/* Recurring Summary */}
                <div className="summary-card recurring-summary">
                  <h3>📊 Recurring Overview</h3>
                  <div className="summary-stats">
                    <div className="summary-stat">
                      <span className="label">Monthly Total</span>
                      <span className="value">{formatCurrency(recurringTotals.monthly)}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Yearly Total</span>
                      <span className="value">{formatCurrency(recurringTotals.yearly)}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Active Items</span>
                      <span className="value">{recurringExpenses.filter(r => r.isActive).length}</span>
                    </div>
                    <div className="summary-stat">
                      <span className="label">Total Items</span>
                      <span className="value">{recurringExpenses.length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Recurring List */}
              <div className="transactions-card">
                <h3>🔄 Recurring Expenses</h3>
                <div className="transactions-list">
                  {recurringExpenses.length === 0 ? (
                    <div className="no-data">No recurring expenses yet. Add bills and subscriptions!</div>
                  ) : (
                    recurringExpenses.map(recurring => {
                      const category = EXPENSE_CATEGORIES.find(c => c.id === recurring.categoryId)
                      const nextDue = recurring.startDate ? calculateNextDate(recurring.startDate, recurring.frequency) : null
                      const isOverdue = nextDue && new Date(nextDue) <= new Date()
                      return (
                        <div key={recurring.id} className={`transaction-row recurring ${!recurring.isActive ? 'inactive' : ''}`}>
                          <span className="trans-icon">{category?.icon || '📋'}</span>
                          <div className="trans-details">
                            <span className="trans-name">{recurring.name}</span>
                            <span className="trans-meta">{category?.name} • {recurring.frequency}{nextDue ? ` • 📅 Next: ${formatDate(nextDue)}` : ''}</span>
                            {isOverdue && recurring.isActive && <span className="recurring-overdue">⚠️ Due today or overdue</span>}
                          </div>
                          <span className="trans-amount expense">{formatCurrency(recurring.amount)}</span>
                          <div className="trans-actions">
                            <button 
                              className={`btn-toggle ${recurring.isActive ? 'active' : ''}`}
                              onClick={() => toggleRecurring(recurring.id)}
                            >
                              {recurring.isActive ? '✓ Active' : 'Paused'}
                            </button>
                            <button className="btn-delete" onClick={() => deleteRecurring(recurring.id)}>🗑️</button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Charts Tab */}
          {activeTab === 'charts' && (
            <div className="charts-page">
              {/* Analytics Sub-Tabs */}
              <div className="analytics-tabs">
                <button className={`analytics-tab ${analyticsTab === 'overview' ? 'active' : ''}`} onClick={() => setAnalyticsTab('overview')}>📊 Overview</button>
                <button className={`analytics-tab ${analyticsTab === 'trends' ? 'active' : ''}`} onClick={() => setAnalyticsTab('trends')}>📈 Trends</button>
                <button className={`analytics-tab ${analyticsTab === 'breakdown' ? 'active' : ''}`} onClick={() => setAnalyticsTab('breakdown')}>🔍 Breakdown</button>
              </div>

              {/* ===== OVERVIEW TAB ===== */}
              {analyticsTab === 'overview' && (
                <div className="charts-grid">
                  {/* Expense Pie Chart */}
                  <div className="chart-card">
                    <h3>📊 Expense Distribution</h3>
                    <div className="pie-chart-container">
                      <div 
                        className="pie-chart"
                        style={{ background: generatePieGradient(categoryExpenses) }}
                      >
                        <div className="pie-center">
                          <span className="pie-total">{formatCurrency(calculateTotalExpenses())}</span>
                          <span className="pie-label">Total Expenses</span>
                        </div>
                      </div>
                      <div className="pie-legend">
                        {categoryExpenses.map(cat => (
                          <div key={cat.id} className="legend-item">
                            <span className="legend-color" style={{ background: cat.color }}></span>
                            <span className="legend-name">{cat.icon} {cat.name}</span>
                            <span className="legend-value">{cat.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Income Pie Chart */}
                  <div className="chart-card">
                    <h3>📊 Income Distribution</h3>
                    <div className="pie-chart-container">
                      <div 
                        className="pie-chart"
                        style={{ background: generatePieGradient(categoryIncome) }}
                      >
                        <div className="pie-center">
                          <span className="pie-total">{formatCurrency(calculateTotalIncome())}</span>
                          <span className="pie-label">Total Income</span>
                        </div>
                      </div>
                      <div className="pie-legend">
                        {categoryIncome.map(cat => (
                          <div key={cat.id} className="legend-item">
                            <span className="legend-color" style={{ background: cat.color }}></span>
                            <span className="legend-name">{cat.icon} {cat.name}</span>
                            <span className="legend-value">{cat.percentage}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Income vs Expense Comparison */}
                  <div className="chart-card full-width">
                    <h3>📈 Income vs Expense Summary</h3>
                    <div className="comparison-chart">
                      <div className="comparison-bars">
                        <div className="comparison-item income">
                          <div className="comp-label">Total Income</div>
                          <div className="comp-bar-container">
                            <div 
                              className="comp-bar"
                              style={{ width: calculateTotalIncome() > 0 ? '100%' : '0%' }}
                            ></div>
                          </div>
                          <div className="comp-value">{formatCurrency(calculateTotalIncome())}</div>
                        </div>
                        <div className="comparison-item expense">
                          <div className="comp-label">Total Expenses</div>
                          <div className="comp-bar-container">
                            <div 
                              className="comp-bar"
                              style={{ 
                                width: calculateTotalIncome() > 0 
                                  ? `${(calculateTotalExpenses() / calculateTotalIncome()) * 100}%`
                                  : calculateTotalExpenses() > 0 ? '100%' : '0%'
                              }}
                            ></div>
                          </div>
                          <div className="comp-value">{formatCurrency(calculateTotalExpenses())}</div>
                        </div>
                        <div className="comparison-item savings">
                          <div className="comp-label">Net Savings</div>
                          <div className="comp-bar-container">
                            <div 
                              className={`comp-bar ${calculateBalance() < 0 ? 'negative' : ''}`}
                              style={{ 
                                width: calculateTotalIncome() > 0 
                                  ? `${Math.abs((calculateBalance() / calculateTotalIncome()) * 100)}%`
                                  : '0%'
                              }}
                            ></div>
                          </div>
                          <div className={`comp-value ${calculateBalance() < 0 ? 'negative' : 'positive'}`}>
                            {formatCurrency(calculateBalance())}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats Cards */}
                  <div className="chart-card full-width">
                    <h3>⚡ Quick Insights</h3>
                    <div className="insights-grid">
                      <div className="insight-card">
                        <span className="insight-icon">📅</span>
                        <span className="insight-value">{formatCurrency(calculateTodayExpenses())}</span>
                        <span className="insight-label">Today's Spending</span>
                      </div>
                      <div className="insight-card">
                        <span className="insight-icon">📆</span>
                        <span className="insight-value">{formatCurrency(calculateWeekExpenses())}</span>
                        <span className="insight-label">This Week</span>
                      </div>
                      <div className="insight-card">
                        <span className="insight-icon">🗓️</span>
                        <span className="insight-value">{formatCurrency(calculateCurrentMonthExpenses())}</span>
                        <span className="insight-label">This Month</span>
                      </div>
                      <div className="insight-card">
                        <span className="insight-icon">💰</span>
                        <span className="insight-value">{calculateSavingsRate()}%</span>
                        <span className="insight-label">Savings Rate</span>
                      </div>
                      <div className="insight-card">
                        <span className="insight-icon">🧾</span>
                        <span className="insight-value">{expenses.length}</span>
                        <span className="insight-label">Total Transactions</span>
                      </div>
                      <div className="insight-card">
                        <span className="insight-icon">📊</span>
                        <span className="insight-value">{expenses.length > 0 ? formatCurrency(calculateTotalExpenses() / expenses.length) : '₹0'}</span>
                        <span className="insight-label">Avg per Transaction</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ===== TRENDS TAB ===== */}
              {analyticsTab === 'trends' && (
                <div className="charts-grid">
                  {/* Monthly Trend SVG Chart */}
                  <div className="chart-card full-width">
                    <h3>📈 6-Month Income vs Expense Trend</h3>
                    <div className="trend-chart-wrapper">
                      {(() => {
                        const trend = getMonthlyTrend()
                        const maxVal = Math.max(...trend.map(m => Math.max(m.income, m.expense)), 1)
                        const chartW = 600, chartH = 250, padL = 60, padR = 20, padT = 20, padB = 40
                        const plotW = chartW - padL - padR, plotH = chartH - padT - padB
                        const stepX = plotW / (trend.length - 1 || 1)
                        const toY = (v) => padT + plotH - (v / maxVal) * plotH
                        const toX = (i) => padL + i * stepX
                        const incPoints = trend.map((m, i) => `${toX(i)},${toY(m.income)}`).join(' ')
                        const expPoints = trend.map((m, i) => `${toX(i)},${toY(m.expense)}`).join(' ')
                        const incArea = `${padL},${padT + plotH} ${incPoints} ${toX(trend.length - 1)},${padT + plotH}`
                        const expArea = `${padL},${padT + plotH} ${expPoints} ${toX(trend.length - 1)},${padT + plotH}`
                        return (
                          <svg viewBox={`0 0 ${chartW} ${chartH}`} className="trend-svg">
                            {/* Grid lines */}
                            {[0, 0.25, 0.5, 0.75, 1].map((f, i) => (
                              <g key={i}>
                                <line x1={padL} y1={toY(maxVal * f)} x2={chartW - padR} y2={toY(maxVal * f)} stroke="var(--border-color)" strokeDasharray="4" />
                                <text x={padL - 8} y={toY(maxVal * f) + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)">
                                  {maxVal * f >= 1000 ? `₹${(maxVal * f / 1000).toFixed(0)}k` : `₹${(maxVal * f).toFixed(0)}`}
                                </text>
                              </g>
                            ))}
                            {/* Area fills */}
                            <polygon points={incArea} fill="rgba(16, 185, 129, 0.15)" />
                            <polygon points={expArea} fill="rgba(239, 68, 68, 0.15)" />
                            {/* Lines */}
                            <polyline points={incPoints} fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            <polyline points={expPoints} fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                            {/* Dots & labels */}
                            {trend.map((m, i) => (
                              <g key={i}>
                                <circle cx={toX(i)} cy={toY(m.income)} r="5" fill="#10b981" stroke="#fff" strokeWidth="2" />
                                <circle cx={toX(i)} cy={toY(m.expense)} r="5" fill="#ef4444" stroke="#fff" strokeWidth="2" />
                                <text x={toX(i)} y={chartH - 8} textAnchor="middle" fontSize="11" fill="var(--text-muted)" fontWeight="600">{m.label}</text>
                              </g>
                            ))}
                          </svg>
                        )
                      })()}
                      <div className="trend-legend">
                        <span className="trend-legend-item"><span className="dot income"></span> Income</span>
                        <span className="trend-legend-item"><span className="dot expense"></span> Expense</span>
                      </div>
                    </div>
                  </div>

                  {/* Savings Trend Bar Chart */}
                  <div className="chart-card full-width">
                    <h3>💹 Monthly Savings Trend</h3>
                    <div className="savings-trend-chart">
                      {(() => {
                        const trend = getMonthlyTrend()
                        const maxSavings = Math.max(...trend.map(m => Math.abs(m.savings)), 1)
                        return trend.map((m, i) => (
                          <div key={i} className="savings-bar-col">
                            <div className="savings-bar-value" style={{ color: m.savings >= 0 ? '#10b981' : '#ef4444' }}>
                              {m.savings >= 0 ? '+' : ''}{formatCurrency(m.savings)}
                            </div>
                            <div className="savings-bar-track">
                              <div 
                                className={`savings-bar-fill ${m.savings >= 0 ? 'positive' : 'negative'}`}
                                style={{ height: `${(Math.abs(m.savings) / maxSavings) * 100}%` }}
                              ></div>
                            </div>
                            <div className="savings-bar-label">{m.label}</div>
                          </div>
                        ))
                      })()}
                    </div>
                  </div>

                  {/* Daily Spending Sparkline */}
                  <div className="chart-card full-width">
                    <h3>📊 Daily Spending This Month</h3>
                    <div className="sparkline-wrapper">
                      {(() => {
                        const daily = getDailySpending()
                        const maxDay = Math.max(...daily.map(d => d.total), 1)
                        return (
                          <div className="sparkline-bars">
                            {daily.map((d, i) => (
                              <div key={i} className="sparkline-col" title={`Day ${d.day}: ${formatCurrency(d.total)}`}>
                                <div 
                                  className={`sparkline-bar ${d.day === new Date().getDate() ? 'today' : ''}`}
                                  style={{ height: `${(d.total / maxDay) * 100}%` }}
                                ></div>
                                {(d.day === 1 || d.day % 5 === 0 || d.day === daily.length) && (
                                  <span className="sparkline-label">{d.day}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        )
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* ===== BREAKDOWN TAB ===== */}
              {analyticsTab === 'breakdown' && (
                <div className="charts-grid">
                  {/* Payment Mode Chart */}
                  <div className="chart-card full-width">
                    <h3>💳 Payment Mode Analysis</h3>
                    <div className="bar-chart">
                      {getPaymentModeData().map(mode => (
                        <div key={mode.id} className="bar-item">
                          <div className="bar-label">
                            <span>{mode.icon}</span>
                            <span>{mode.name}</span>
                          </div>
                          <div className="bar-container">
                            <div 
                              className="bar-fill"
                              style={{ 
                                width: `${mode.percentage}%`,
                                background: `linear-gradient(90deg, #FF9933, #138808)`
                              }}
                            ></div>
                          </div>
                          <div className="bar-value">{formatCurrency(mode.total)}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Spending by Day of Week */}
                  <div className="chart-card">
                    <h3>📆 Spending by Day of Week</h3>
                    <div className="day-of-week-chart">
                      {(() => {
                        const dayData = getSpendingByDayOfWeek()
                        const maxDay = Math.max(...dayData.map(d => d.total), 1)
                        return dayData.map((d, i) => (
                          <div key={i} className="dow-bar-col">
                            <div className="dow-bar-track">
                              <div 
                                className="dow-bar-fill"
                                style={{ height: `${(d.total / maxDay) * 100}%` }}
                              ></div>
                            </div>
                            <span className="dow-label">{d.name}</span>
                            <span className="dow-value">{d.total > 0 ? formatCurrency(d.total) : '-'}</span>
                          </div>
                        ))
                      })()}
                    </div>
                  </div>

                  {/* Top 5 Expenses */}
                  <div className="chart-card">
                    <h3>🏆 Top 5 Biggest Expenses</h3>
                    <div className="top-expenses-list">
                      {getTopExpenses().length === 0 ? (
                        <div className="no-data">No expenses recorded yet</div>
                      ) : (
                        getTopExpenses().map((exp, i) => {
                          const maxAmt = getTopExpenses()[0]?.amount || 1
                          return (
                            <div key={exp.id} className="top-expense-item">
                              <span className="top-rank">#{i + 1}</span>
                              <span className="top-icon">{exp.category.icon}</span>
                              <div className="top-details">
                                <span className="top-name">{exp.name}</span>
                                <div className="top-bar-track">
                                  <div className="top-bar-fill" style={{ width: `${(exp.amount / maxAmt) * 100}%` }}></div>
                                </div>
                              </div>
                              <span className="top-amount">{formatCurrency(exp.amount)}</span>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </div>

                  {/* Expense-to-Income Ratio by Month */}
                  <div className="chart-card full-width">
                    <h3>📉 Expense-to-Income Ratio (Last 6 Months)</h3>
                    <div className="ratio-chart">
                      {getMonthlyRatios().map((m, i) => (
                        <div key={i} className="ratio-col">
                          <div className="ratio-ring-wrapper">
                            <svg viewBox="0 0 80 80" className="ratio-ring">
                              <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border-color)" strokeWidth="6" />
                              <circle 
                                cx="40" cy="40" r="34" fill="none" 
                                stroke={Number(m.ratio) > 100 ? '#ef4444' : Number(m.ratio) > 75 ? '#f59e0b' : '#10b981'}
                                strokeWidth="6" strokeLinecap="round"
                                strokeDasharray={`${(Math.min(Number(m.ratio), 100) / 100) * 213.6} 213.6`}
                                transform="rotate(-90 40 40)"
                              />
                              <text x="40" y="43" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--text-primary)">
                                {m.ratio}%
                              </text>
                            </svg>
                          </div>
                          <span className="ratio-label">{m.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="history-page">
              {/* Filters */}
              <div className="filters-card">
                <h3>🔍 Filter Transactions</h3>
                <div className="filters-grid">
                  <div className="filter-group">
                    <label>Category</label>
                    <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                      <option value="all">All Categories</option>
                      {EXPENSE_CATEGORIES.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Payment Mode</label>
                    <select value={filterPaymentMode} onChange={(e) => setFilterPaymentMode(e.target.value)}>
                      <option value="all">All Modes</option>
                      {PAYMENT_MODES.map(mode => (
                        <option key={mode.id} value={mode.id}>{mode.icon} {mode.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Month</label>
                    <select value={filterMonth} onChange={(e) => setFilterMonth(e.target.value)}>
                      <option value="all">All Time</option>
                      {getUniqueMonths().map(month => (
                        <option key={month} value={month}>{month}</option>
                      ))}
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Date Range</label>
                    <div className="date-range">
                      <input 
                        type="date" 
                        value={dateRange.start}
                        onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                        placeholder="From"
                      />
                      <span>to</span>
                      <input 
                        type="date" 
                        value={dateRange.end}
                        onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                        placeholder="To"
                      />
                    </div>
                  </div>
                </div>
                <button 
                  className="btn-clear-filters"
                  onClick={() => {
                    setFilterCategory('all')
                    setFilterPaymentMode('all')
                    setFilterMonth('all')
                    setDateRange({ start: '', end: '' })
                  }}
                >
                  Clear Filters
                </button>
              </div>

              {/* Filtered Summary */}
              <div className="filter-summary">
                <span>Showing {getFilteredExpenses().length} expenses</span>
                <span>Total: {formatCurrency(getFilteredExpenses().reduce((t, e) => t + e.amount, 0))}</span>
              </div>

              {/* Transactions List */}
              <div className="transactions-card">
                <h3>📜 Transaction History</h3>
                <div className="transactions-list">
                  {getFilteredExpenses().length === 0 ? (
                    <div className="no-data">No transactions match your filters</div>
                  ) : (
                    getFilteredExpenses().map(expense => (
                      <div key={expense.id} className="transaction-row expense">
                        <span className="trans-icon">{expense.category.icon}</span>
                        <div className="trans-details">
                          <span className="trans-name">{expense.name}</span>
                          <span className="trans-meta">{expense.category.name} • {expense.paymentMode.name} • {formatDate(expense.date)}</span>
                        </div>
                        <span className="trans-amount expense">-{formatCurrency(expense.amount)}</span>
                        <button className="btn-delete" onClick={() => deleteExpense(expense.id)}>🗑️</button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="main-footer">
          <p>Digital Khata - Expense Tracker for Indians | Group 6 Microproject</p>
          <p>Built with React + Vite | Real-time tracking since {new Date().getFullYear()}</p>
        </footer>
      </main>
    </div>
  )
}

export default App
