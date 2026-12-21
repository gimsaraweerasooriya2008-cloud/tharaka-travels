
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import api from '../admin/api'

// -----------------------------------------
// Currency Configuration
// -----------------------------------------

const CurrencyContext = createContext(null)

const STORAGE_KEY = 'tharaka_currency_v1'
const FALLBACK_USD_LKR = 332.65
const FALLBACK_EUR_LKR = 365.00

const SUPPORTED_CURRENCIES = ['LKR', 'USD', 'EUR']

// -----------------------------------------
// Currency Provider
// -----------------------------------------

export function CurrencyProvider({ children }) {

  // Get saved currency
  const [currency, setCurrencyState] = useState(() => {
    try {
      if (typeof window === 'undefined') return 'USD'

      const saved = localStorage.getItem(STORAGE_KEY)

      return SUPPORTED_CURRENCIES.includes(saved)
        ? saved
        : 'USD'
    } catch {
      return 'USD'
    }
  })

  // Exchange rate
  const [usdLkrRate, setUsdLkrRate] = useState(FALLBACK_USD_LKR)
  const [eurLkrRate, setEurLkrRate] = useState(FALLBACK_EUR_LKR)

  const [rateLoading, setRateLoading] = useState(true)

  const [rateError, setRateError] = useState(false)

  // -----------------------------------------
  // Load Exchange Rate From Laravel Backend
  // -----------------------------------------

  useEffect(() => {
    let active = true

    const fetchExchangeRate = async () => {
      try {
        const response = await api.get('/currency/rate')

        const data = response?.data?.data ?? response?.data

        const rate = Number(data?.usd_lkr_rate)
        const euroRate = Number(data?.eur_lkr_rate)

        if (Number.isFinite(rate) && rate > 0 && active) {
          setUsdLkrRate(rate)
          if (Number.isFinite(euroRate) && euroRate > 0) setEurLkrRate(euroRate)
          setRateError(false)
        } else {
          throw new Error('Invalid USD/LKR exchange rate received.')
        }

      } catch (error) {
        console.warn(
          'Unable to load exchange rate. Using fallback rate:',
          error?.message
        )

        if (active) {
          setRateError(true)
          setUsdLkrRate(FALLBACK_USD_LKR)
          setEurLkrRate(FALLBACK_EUR_LKR)
        }

      } finally {
        if (active) {
          setRateLoading(false)
        }
      }
    }

    fetchExchangeRate()

    return () => {
      active = false
    }
  }, [])

  // -----------------------------------------
  // Change Currency
  // -----------------------------------------

  const setCurrency = useCallback((nextCurrency) => {

    const normalized = SUPPORTED_CURRENCIES.includes(nextCurrency)
      ? nextCurrency
      : 'LKR'

    setCurrencyState(normalized)

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, normalized)
      }
    } catch (error) {
      console.warn('Unable to save currency preference.')
    }

  }, [])

  // -----------------------------------------
  // Number Formatter
  // -----------------------------------------

  const formatCurrency = useCallback((amount, selectedCurrency, options = {}) => {

    return new Intl.NumberFormat(
      selectedCurrency === 'USD' ? 'en-US' : selectedCurrency === 'EUR' ? 'de-DE' : 'en-LK',
      {
        style: 'currency',
        currency: selectedCurrency,
        minimumFractionDigits: options.minimumFractionDigits ?? 2,
        maximumFractionDigits: options.maximumFractionDigits ?? 2,
      }
    ).format(amount)

  }, [])

  // -----------------------------------------
  // Format LKR Amount To Selected Currency
  // -----------------------------------------

  const formatMoney = useCallback((lkrAmount, options = {}) => {

    if (
      lkrAmount === null ||
      lkrAmount === undefined ||
      lkrAmount === ''
    ) {
      return 'Request a quote'
    }

    const amount = Number(lkrAmount)

    if (!Number.isFinite(amount)) {
      return 'Request a quote'
    }

    const converted = currency === 'USD'
      ? amount / usdLkrRate
      : currency === 'EUR'
        ? amount / eurLkrRate
        : amount

    return formatCurrency(converted, currency, options)

  }, [currency, usdLkrRate, eurLkrRate, formatCurrency])

  // -----------------------------------------
  // Format From Original Currency
  // -----------------------------------------

  const formatFrom = useCallback((amountValue, sourceCurrency = 'LKR') => {

    if (
      amountValue === null ||
      amountValue === undefined ||
      amountValue === ''
    ) {
      return 'Request a quote'
    }

    const amount = Number(amountValue)

    if (!Number.isFinite(amount)) {
      return 'Request a quote'
    }

    const source = ['USD', 'EUR'].includes(sourceCurrency) ? sourceCurrency : 'LKR'

    let converted = amount

    if (source !== currency) {

      const sourceRate = source === 'USD' ? usdLkrRate : source === 'EUR' ? eurLkrRate : 1
      const targetRate = currency === 'USD' ? usdLkrRate : currency === 'EUR' ? eurLkrRate : 1
      converted = amount * sourceRate / targetRate

    }

    return formatCurrency(converted, currency)

  }, [currency, usdLkrRate, eurLkrRate, formatCurrency])

  // -----------------------------------------
  // Convert LKR To Selected Currency
  // -----------------------------------------

  const convertLkrToSelected = useCallback((lkrAmount) => {

    if (
      lkrAmount === null ||
      lkrAmount === undefined ||
      lkrAmount === ''
    ) {
      return null
    }

    const amount = Number(lkrAmount)

    if (!Number.isFinite(amount)) {
      return null
    }

    const converted = currency === 'USD'
      ? amount / usdLkrRate
      : currency === 'EUR'
        ? amount / eurLkrRate
        : amount

    return Number(converted.toFixed(2))

  }, [currency, usdLkrRate, eurLkrRate])

  // -----------------------------------------
  // Convert Any Currency
  // -----------------------------------------

  const convertCurrency = useCallback((
    amountValue,
    fromCurrency = 'LKR',
    toCurrency = currency
  ) => {

    const amount = Number(amountValue)

    if (!Number.isFinite(amount)) {
      return null
    }

    const from = ['USD', 'EUR'].includes(fromCurrency) ? fromCurrency : 'LKR'
    const to = ['USD', 'EUR'].includes(toCurrency) ? toCurrency : 'LKR'

    if (from === to) {
      return Number(amount.toFixed(2))
    }

    const fromRate = from === 'USD' ? usdLkrRate : from === 'EUR' ? eurLkrRate : 1
    const toRate = to === 'USD' ? usdLkrRate : to === 'EUR' ? eurLkrRate : 1
    const converted = amount * fromRate / toRate

    return Number(converted.toFixed(2))

  }, [currency, usdLkrRate, eurLkrRate])

  // -----------------------------------------
  // Provider Values
  // -----------------------------------------

  const value = useMemo(() => ({

    // Current currency
    currency,

    // Change currency
    setCurrency,

    // Exchange rate
    usdLkrRate,
    eurLkrRate,

    // Loading and error states
    rateLoading,
    rateError,

    // Currency formatting
    formatMoney,
    formatFrom,
    formatCurrency,

    // Currency conversion
    convertLkrToSelected,
    convertCurrency,

  }), [
    currency,
    setCurrency,
    usdLkrRate,
    eurLkrRate,
    rateLoading,
    rateError,
    formatMoney,
    formatFrom,
    formatCurrency,
    convertLkrToSelected,
    convertCurrency,
  ])

  // -----------------------------------------
  // Render Provider
  // -----------------------------------------

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  )
}

// -----------------------------------------
// Currency Hook
// -----------------------------------------

export function useCurrency() {

  const context = useContext(CurrencyContext)

  if (context === null) {
    throw new Error(
      'useCurrency must be used inside CurrencyProvider. ' +
      'Please wrap your application with CurrencyProvider in main.jsx.'
    )
  }

  return context
}

export default CurrencyContext
