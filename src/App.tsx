import { useState } from 'react'
import './App.css'

type Operator = '+' | '-' | '*' | '/'

const MAX_DISPLAY_LENGTH = 12

const formatNumber = (value: number): string => {
  // 非法结果统一降级为错误态，避免直接展示 Infinity / NaN。
  if (!Number.isFinite(value)) {
    return 'Error'
  }

  if (Number.isInteger(value)) {
    return value.toString()
  }

  // 控制小数精度，减少浮点运算导致的长尾误差。
  const rounded = parseFloat(value.toFixed(10))
  return rounded.toString()
}

const calculate = (left: number, right: number, operator: Operator): number => {
  switch (operator) {
    case '+':
      return left + right
    case '-':
      return left - right
    case '*':
      return left * right
    case '/':
      return left / right
  }
}

function App() {
  // 当前屏幕展示值。
  const [display, setDisplay] = useState('0')
  // 记录上一次确认的数字，供后续运算使用。
  const [previousValue, setPreviousValue] = useState<number | null>(null)
  // 当前待执行的运算符。
  const [operator, setOperator] = useState<Operator | null>(null)
  // 标记下一次数字输入是否应覆盖当前显示值。
  const [waitingForNewValue, setWaitingForNewValue] = useState(false)

  const resetAll = () => {
    setDisplay('0')
    setPreviousValue(null)
    setOperator(null)
    setWaitingForNewValue(false)
  }

  const inputDigit = (digit: string) => {
    if (display === 'Error') {
      // 错误态下重新输入数字时，直接开始一轮新计算。
      setDisplay(digit)
      setPreviousValue(null)
      setOperator(null)
      setWaitingForNewValue(false)
      return
    }

    if (waitingForNewValue) {
      setDisplay(digit)
      setWaitingForNewValue(false)
      return
    }

    if (display.length >= MAX_DISPLAY_LENGTH) {
      return
    }

    setDisplay((prev) => (prev === '0' ? digit : prev + digit))
  }

  const inputDot = () => {
    if (display === 'Error') {
      setDisplay('0.')
      setPreviousValue(null)
      setOperator(null)
      setWaitingForNewValue(false)
      return
    }

    if (waitingForNewValue) {
      setDisplay('0.')
      setWaitingForNewValue(false)
      return
    }

    if (!display.includes('.')) {
      setDisplay((prev) => prev + '.')
    }
  }

  const deleteLast = () => {
    if (display === 'Error') {
      resetAll()
      return
    }

    if (waitingForNewValue) {
      setDisplay('0')
      setWaitingForNewValue(false)
      return
    }

    setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'))
  }

  const handleOperator = (nextOperator: Operator) => {
    if (display === 'Error') {
      resetAll()
      return
    }

    if (operator && waitingForNewValue) {
      // 连续点击运算符时，只更新运算符，不提前触发计算。
      setOperator(nextOperator)
      return
    }

    const inputValue = parseFloat(display)

    if (previousValue === null) {
      setPreviousValue(inputValue)
    } else if (operator) {
      // 已有上一轮结果时，先结算，再把结果作为下一轮起点。
      const result = calculate(previousValue, inputValue, operator)
      const formatted = formatNumber(result)

      if (formatted === 'Error') {
        setDisplay('Error')
        setPreviousValue(null)
        setOperator(null)
        setWaitingForNewValue(true)
        return
      }

      setDisplay(formatted)
      setPreviousValue(result)
    }

    setOperator(nextOperator)
    setWaitingForNewValue(true)
  }

  const handleEquals = () => {
    if (display === 'Error') {
      resetAll()
      return
    }

    if (!operator || previousValue === null) {
      return
    }

    const inputValue = parseFloat(display)
    const result = calculate(previousValue, inputValue, operator)
    const formatted = formatNumber(result)

    if (formatted === 'Error') {
      setDisplay('Error')
      setPreviousValue(null)
      setOperator(null)
      setWaitingForNewValue(true)
      return
    }

    setDisplay(formatted)
    setPreviousValue(null)
    setOperator(null)
    setWaitingForNewValue(true)
  }

  const isOperatorActive = (value: Operator) =>
    operator === value && waitingForNewValue

  return (
    <main className="calculator" aria-label="Calculator">
      {/* 只读展示区，用来模拟计算器屏幕。 */}
      <div className="display" role="textbox" aria-label="Display">
        {display}
      </div>

      <section className="keypad" aria-label="Calculator keypad">
        <button className="key key--control" onClick={resetAll}>
          C
        </button>
        <button className="key key--control" onClick={deleteLast}>
          DEL
        </button>
        <button
          className={`key key--operator ${
            isOperatorActive('/') ? 'is-active' : ''
          }`}
          onClick={() => handleOperator('/')}
        >
          ÷
        </button>
        <button
          className={`key key--operator ${
            isOperatorActive('*') ? 'is-active' : ''
          }`}
          onClick={() => handleOperator('*')}
        >
          ×
        </button>

        <button className="key" onClick={() => inputDigit('7')}>
          7
        </button>
        <button className="key" onClick={() => inputDigit('8')}>
          8
        </button>
        <button className="key" onClick={() => inputDigit('9')}>
          9
        </button>
        <button
          className={`key key--operator ${
            isOperatorActive('-') ? 'is-active' : ''
          }`}
          onClick={() => handleOperator('-')}
        >
          -
        </button>

        <button className="key" onClick={() => inputDigit('4')}>
          4
        </button>
        <button className="key" onClick={() => inputDigit('5')}>
          5
        </button>
        <button className="key" onClick={() => inputDigit('6')}>
          6
        </button>
        <button
          className={`key key--operator ${
            isOperatorActive('+') ? 'is-active' : ''
          }`}
          onClick={() => handleOperator('+')}
        >
          +
        </button>

        <button className="key" onClick={() => inputDigit('1')}>
          1
        </button>
        <button className="key" onClick={() => inputDigit('2')}>
          2
        </button>
        <button className="key" onClick={() => inputDigit('3')}>
          3
        </button>
        <button className="key key--equals" onClick={handleEquals}>
          =
        </button>

        <button className="key key--zero" onClick={() => inputDigit('0')}>
          0
        </button>
        <button className="key" onClick={inputDot}>
          .
        </button>
      </section>
    </main>
  )
}

export default App
