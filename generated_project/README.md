# SimpleCalculatorApp

**A lightweight, pure‑JavaScript calculator** that runs entirely in the browser. It provides basic arithmetic operations, keyboard support, responsive styling, and a clean separation between the calculation engine and the UI.

---

## Features

- **Basic arithmetic** – addition, subtraction, multiplication, and division.
- **Pure calculation engine** – the `Calculator` class contains no DOM manipulation; it can be reused in any JavaScript environment.
- **Error handling** – division‑by‑zero and malformed expressions are caught and displayed.
- **Keyboard shortcuts** – use the number keys, `+ – * /`, `Enter` (or `=`) for evaluation, and `Esc`/`c` to clear.
- **Responsive UI** – adapts to small screens via CSS variables and media queries.
- **Theming via CSS variables** – easy colour and spacing adjustments.
- **No external dependencies** – pure HTML, CSS and modern ES modules.

---

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/simple-calculator-app.git
   cd simple-calculator-app
   ```
2. **Open the application**
   - Simply double‑click `index.html` or open it in a browser (`File → Open`).
3. **Optional: Run a local development server** (useful for module imports in some browsers)
   ```bash
   # Using Python 3
   python -m http.server 8000
   # Then navigate to http://localhost:8000
   ```
   Or any other static‑file server of your choice.

---

## Folder / File Structure

```
├─ index.html      # Main HTML page – loads the UI and script modules
├─ script.js       # Calculator engine + UI wiring (ES module)
└─ styles.css      # All visual styling, using CSS variables
```

- **`index.html`** – contains the calculator markup, loads `script.js` as a module, and links `styles.css`.
- **`script.js`** – exports the pure `parseExpression` function and the `Calculator` class. It also sets up DOM event listeners, button click handling, and keyboard mapping.
- **`styles.css`** – defines colour palettes, spacing, button grid layout, and responsive adjustments.

---

## JavaScript Architecture

### `Calculator` Class API

| Method | Description |
|--------|-------------|
| `append(value: string)` | Adds a digit, decimal point, or operator to the current expression. Handles basic validation (e.g., prevents two operators in a row, multiple decimals in a number). |
| `clear()` | Resets the expression, result, and error state to the initial values. |
| `evaluate()` | Parses the current expression using the pure `parseExpression` function. Stores the numeric result in `result` or an `Error` object in `error`. |
| `getDisplay(): string` | Returns the string that should be shown on the calculator screen. If an error exists, its message is returned; otherwise the last result (or the current expression) is shown. |

*The class also contains private helper methods (`add`, `subtract`, `multiply`, `divide`) that are not used directly by the UI but illustrate a typical OO design.*

### UI Handling (DOM ↔ Calculator)

- The script waits for `DOMContentLoaded` before instantiating a `Calculator` object.
- **Button clicks** – each button has `data-action` and optional `data-value` attributes. A click listener reads these attributes and forwards the appropriate action (`digit`, `decimal`, `operator`, `clear`, `equals`) to the `handleAction` function.
- **Keyboard support** – a `keydown` listener maps keys (`0‑9`, `.`, `+`, `-`, `*`, `/`, `Enter`, `Escape`, `c`) to the same action objects used by the button handler.
- `updateDisplay()` pulls the current UI string from `calc.getDisplay()` and toggles the `.error` class on the display element when an error is present.
- The UI layer **does not** perform any calculations; it only forwards user intent to the pure `Calculator` instance and reflects the resulting state.

### Pure Calculation Logic

- `parseExpression(expr: string): number` implements a **shunting‑yard algorithm** to convert an infix expression to Reverse Polish Notation (RPN) and then evaluates it.
- The parser is completely independent of the DOM, making it easy to unit‑test or reuse in other contexts.

---

## Styling

- All colours, spacing, and font sizes are defined as **CSS custom properties** (`--color-bg`, `--font-base`, etc.) at `:root`. Changing a variable automatically updates the whole UI.
- The calculator layout uses **CSS Grid** (`.buttons-grid`) for a clean 4‑column button arrangement.
- **Responsive design** – a media query (`max-width: 400px`) reduces the base font size, display size, and button padding for smaller devices, ensuring the UI remains usable on phones.
- Error states are highlighted by switching the display background to `--color-error-bg`.

---

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests. Please follow these guidelines:

1. Fork the repository.
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Keep the code style consistent with the existing files.
4. Ensure any new functionality is covered by appropriate comments (and tests, if applicable).
5. Submit a pull request with a clear description of the changes.

---

## License

[Insert license information here – e.g., MIT License]
