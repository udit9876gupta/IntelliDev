/**
 * Calculator module providing a pure calculation engine.
 *
 * @module Calculator
 */

/**
 * Token types used by the parser.
 * @typedef {'number'|'operator'} TokenType
 */

/**
 * Represents a token produced by {@link parseExpression}.
 * @typedef {Object} Token
 * @property {TokenType} type - The type of the token.
 * @property {string} value - The raw string value of the token.
 */

/**
 * Parses a mathematical expression string and computes its numeric result.
 * Supports the four basic operators: +, -, *, /. Operator precedence is
 * respected (*/ have higher precedence than +-) and left‑associative.
 *
 * The implementation uses the shunting‑yard algorithm to convert the
 * infix expression to Reverse Polish Notation (RPN) and then evaluates the
 * RPN stack.
 *
 * @param {string} expr - The expression to evaluate, e.g. "12+3*4".
 * @returns {number} The computed result.
 * @throws {Error} If the expression is malformed or a division by zero occurs.
 */
export function parseExpression(expr) {
  if (typeof expr !== 'string') {
    throw new Error('Expression must be a string');
  }

  // Helper to determine if a character is an operator.
  const isOperator = (ch) => '+-*/'.includes(ch);

  // Tokenise the input.
  /** @type {Token[]} */
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ') {
      i++; // skip whitespace
      continue;
    }
    if (isOperator(ch)) {
      tokens.push({ type: 'operator', value: ch });
      i++;
    } else if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        if (expr[i] === '.') {
          dotCount++;
          if (dotCount > 1) {
            throw new Error('Invalid number format');
          }
        }
        numStr += expr[i];
        i++;
      }
      if (numStr === '.' || numStr === '') {
        throw new Error('Invalid number');
      }
      tokens.push({ type: 'number', value: numStr });
    } else {
      throw new Error(`Unexpected character '${ch}'`);
    }
  }

  // Shunting‑yard algorithm.
  const outputQueue = [];
  const operatorStack = [];
  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const associativity = { '+': 'L', '-': 'L', '*': 'L', '/': 'L' };

  for (const token of tokens) {
    if (token.type === 'number') {
      outputQueue.push(token);
    } else if (token.type === 'operator') {
      while (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1].type === 'operator' &&
        ((associativity[token.value] === 'L' &&
          precedence[token.value] <= precedence[operatorStack[operatorStack.length - 1].value]) ||
          (associativity[token.value] === 'R' &&
          precedence[token.value] < precedence[operatorStack[operatorStack.length - 1].value]))
      ) {
        outputQueue.push(operatorStack.pop());
      }
      operatorStack.push(token);
    }
  }

  while (operatorStack.length > 0) {
    const op = operatorStack.pop();
    if (op.type !== 'operator') {
      throw new Error('Mismatched parentheses'); // Not used here but kept for completeness
    }
    outputQueue.push(op);
  }

  // Evaluate RPN.
  const evalStack = [];
  for (const token of outputQueue) {
    if (token.type === 'number') {
      evalStack.push(parseFloat(token.value));
    } else if (token.type === 'operator') {
      if (evalStack.length < 2) {
        throw new Error('Malformed expression');
      }
      const b = evalStack.pop();
      const a = evalStack.pop();
      let res;
      switch (token.value) {
        case '+':
          res = a + b;
          break;
        case '-':
          res = a - b;
          break;
        case '*':
          res = a * b;
          break;
        case '/':
          if (b === 0) {
            throw new Error('Division by zero');
          }
          res = a / b;
          break;
        default:
          throw new Error(`Unsupported operator ${token.value}`);
      }
      evalStack.push(res);
    }
  }

  if (evalStack.length !== 1) {
    throw new Error('Malformed expression');
  }
  return evalStack[0];
}

/**
 * Calculator class that maintains an expression, its last computed result,
 * and any error state.
 */
export class Calculator {
  /**
   * Creates a new Calculator instance.
   */
  constructor() {
    /** @type {string} */
    this.expression = '';
    /** @type {number|null} */
    this.result = null;
    /** @type {Error|null} */
    this.error = null;
  }

  /**
   * Adds a character (digit, decimal point, or operator) to the current
   * expression while preventing obvious invalid sequences.
   *
   * @param {string} value - The character to append.
   */
  append(value) {
    if (typeof value !== 'string' || value.length !== 1) {
      throw new Error('Append value must be a single character string');
    }
    const operators = '+-*/';
    const lastChar = this.expression.slice(-1);

    // Disallow two operators in a row (except a leading minus for a negative number).
    if (operators.includes(value)) {
      if (this.expression === '' && value !== '-') {
        // Expression cannot start with +, *, /
        return;
      }
      if (operators.includes(lastChar)) {
        // Replace the previous operator with the new one (common calculator behaviour).
        this.expression = this.expression.slice(0, -1) + value;
        return;
      }
    }

    // Disallow multiple decimal points within the same numeric token.
    if (value === '.') {
      // Find the start of the current numeric token.
      let i = this.expression.length - 1;
      while (i >= 0 && !operators.includes(this.expression[i])) {
        i--;
      }
      const currentNumber = this.expression.slice(i + 1);
      if (currentNumber.includes('.')) {
        return; // ignore additional decimal point
      }
      if (currentNumber === '') {
        // prepend a leading zero for expressions like ".5"
        this.expression += '0';
      }
    }

    this.expression += value;
  }

  /**
   * Resets the calculator to its initial state.
   */
  clear() {
    this.expression = '';
    this.result = null;
    this.error = null;
  }

  /**
   * Performs addition.
   * @private
   * @param {number} a
   * @param {number} b
   * @returns {number}
   */
  add(a, b) {
    return a + b;
  }

  /**
   * Performs subtraction.
   * @private
   * @param {number} a
   * @param {number} b
   * @returns {number}
   */
  subtract(a, b) {
    return a - b;
  }

  /**
   * Performs multiplication.
   * @private
   * @param {number} a
   * @param {number} b
   * @returns {number}
   */
  multiply(a, b) {
    return a * b;
  }

  /**
   * Performs division.
   * @private
   * @param {number} a
   * @param {number} b
   * @returns {number}
   * @throws {Error} When dividing by zero.
   */
  divide(a, b) {
    if (b === 0) {
      throw new Error('Division by zero');
    }
    return a / b;
  }

  /**
   * Evaluates the current expression using {@link parseExpression}.
   * The result is stored in {@link Calculator#result}. Any error encountered
   * during evaluation is stored in {@link Calculator#error}.
   */
  evaluate() {
    this.error = null;
    try {
      // Use the pure parser to compute the result.
      const rawResult = parseExpression(this.expression);
      // For consistency with the class's helper methods, we could route through them,
      // but the parser already handles precedence and division‑by‑zero checks.
      this.result = rawResult;
    } catch (e) {
      this.result = null;
      if (e instanceof Error) {
        this.error = e;
      } else {
        this.error = new Error(String(e));
      }
    }
  }

  /**
   * Returns the string that should be displayed on the UI.
   * If an error exists, its message is returned. Otherwise the last result
   * (if present) is shown; if no result yet, the current expression is shown.
   *
   * @returns {string}
   */
  getDisplay() {
    if (this.error) {
      return this.error.message;
    }
    if (this.result !== null) {
      // Trim trailing zeros for integer‑like results.
      const numStr = Number.isInteger(this.result)
        ? this.result.toString()
        : this.result.toString();
      return numStr;
    }
    return this.expression || '0';
  }
}

/* -------------------------------------------------------------------------- */
/* UI handling – wires DOM events to the Calculator instance.                */
/* -------------------------------------------------------------------------- */

// The UI code runs after the DOM is ready.
document.addEventListener('DOMContentLoaded', () => {
  // Instantiate the calculator engine.
  const calc = new Calculator();

  // Cache DOM elements.
  const displayEl = document.getElementById('display');
  const buttonEls = document.querySelectorAll('.calc-btn');

  /**
   * Updates the calculator display and error styling.
   */
  function updateDisplay() {
    if (!displayEl) return;
    displayEl.textContent = calc.getDisplay();
    if (calc.error) {
      displayEl.classList.add('error');
    } else {
      displayEl.classList.remove('error');
    }
  }

  /**
   * Handles an action coming from a button click or a keyboard event.
   * @param {string} action - The action type (digit, decimal, operator, clear, equals).
   * @param {string} [value] - The associated value, when applicable.
   */
  function handleAction(action, value) {
    // If an error is present, ignore all actions except clear.
    if (calc.error && action !== 'clear') {
      return;
    }

    switch (action) {
      case 'digit':
      case 'decimal':
        calc.append(value);
        break;
      case 'operator':
        calc.append(value);
        break;
      case 'clear':
        calc.clear();
        break;
      case 'equals':
        calc.evaluate();
        break;
      default:
        // Unknown action – do nothing.
        break;
    }
    updateDisplay();
  }

  // Attach click listeners to calculator buttons.
  buttonEls.forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      const value = btn.dataset.value;
      handleAction(action, value);
    });
  });

  // Keyboard support.
  document.addEventListener('keydown', (e) => {
    const keyMap = {
      '0': { action: 'digit', value: '0' },
      '1': { action: 'digit', value: '1' },
      '2': { action: 'digit', value: '2' },
      '3': { action: 'digit', value: '3' },
      '4': { action: 'digit', value: '4' },
      '5': { action: 'digit', value: '5' },
      '6': { action: 'digit', value: '6' },
      '7': { action: 'digit', value: '7' },
      '8': { action: 'digit', value: '8' },
      '9': { action: 'digit', value: '9' },
      '.': { action: 'decimal', value: '.' },
      '+': { action: 'operator', value: '+' },
      '-': { action: 'operator', value: '-' },
      '*': { action: 'operator', value: '*' },
      '/': { action: 'operator', value: '/' },
      'Enter': { action: 'equals' },
      '=': { action: 'equals' },
      'Escape': { action: 'clear' },
      'c': { action: 'clear' },
      'C': { action: 'clear' },
    };

    const mapping = keyMap[e.key];
    if (mapping) {
      e.preventDefault();
      handleAction(mapping.action, mapping.value);
    }
  });

  // Initial display.
  updateDisplay();
});
