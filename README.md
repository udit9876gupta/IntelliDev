# IntelliDev 🚀

**AI-Powered Engineering Project Generator** – Automatically plan, architect, and implement full-stack projects using multi-agent LLM workflows.

IntelliDev uses a sophisticated three-stage agent system to transform natural language project descriptions into fully functional applications. Simply describe what you want to build, and watch as AI agents handle planning, architecture design, and code generation.

---

## ✨ Features

- **🤖 Multi-Agent Architecture**
  - **Planner Agent** – Converts user requirements into a structured project plan
  - **Architect Agent** – Breaks down the plan into granular implementation tasks with dependencies
  - **Coder Agent** – Executes tasks and generates production-ready code using LangGraph

- **🎨 Modern Web UI** – Streamlit-based interface for easy project generation and file browsing

- **📊 Real-time Progress Tracking** – Monitor each stage of project generation with visual feedback

- **🛠️ Full-Stack Support** – Generate projects in HTML/CSS/JavaScript, Python, and more

- **💾 File Management** – Built-in tools for reading, writing, and listing project files

- **⌨️ CLI Interface** – Command-line access with configurable recursion limits

- **🔒 Safe Execution** – Path validation ensures code generation stays within project boundaries

---

## 🏗️ Architecture

### Agent Workflow

```
User Input
    ↓
┌─────────────────────┐
│  PLANNER AGENT      │  ← Converts user prompt to structured Plan
│  (LLM + Pydantic)   │
└──────────┬──────────┘
           ↓
┌─────────────────────┐
│  ARCHITECT AGENT    │  ← Breaks Plan into TaskPlan with dependencies
│  (LLM + Pydantic)   │
└──────────┬──────────┘
           ↓
┌─────────────────────┐
│  CODER AGENT        │  ← Iterates through tasks and generates code
│  (ReAct + Tools)    │
└──────────┬──────────┘
           ↓
    Generated Project
```

### Key Components

| Component | Purpose |
|-----------|---------|
| [`agent/graph.py`](agent/graph.py) | LanGraph state machine defining agent workflow |
| [`agent/states.py`](agent/states.py) | Pydantic models for Plan, TaskPlan, and CoderState |
| [`agent/prompts.py`](agent/prompts.py) | System prompts for each agent stage |
| [`agent/tools.py`](agent/tools.py) | File I/O and project management tools |
| [`streamlit_app.py`](streamlit_app.py) | Web UI for project generation and visualization |
| [`main.py`](main.py) | CLI entry point for headless execution |

---

## 🚀 Quick Start

### Prerequisites

- Python 3.12+
- GROQ API Key (get one free from [groq.com](https://console.groq.com))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/intellidev.git
   cd intellidev
   ```

2. **Create a virtual environment**
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -e .
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env and add your GROQ_API_KEY
   ```

### Usage

#### Web UI (Recommended)

```bash
streamlit run streamlit_app.py
```

Then open `http://localhost:8501` in your browser.

#### Command Line

```bash
python main.py
# Enter your project prompt when prompted
```

With custom recursion limit:
```bash
python main.py --recursion-limit 200
```

---

## 📋 Example Usage

### Generate a Calculator App

**Input:**
```
Build a lightweight, pure-JavaScript calculator with basic arithmetic operations, 
keyboard support, responsive design, and error handling for division by zero.
```

**Output:**
- Structured project plan with features and tech stack
- Task breakdown with implementation order
- Generated files:
  - `index.html` – Calculator UI
  - `script.js` – Pure calculation engine
  - `styles.css` – Responsive styling
  - `README.md` – Project documentation

See the [generated_project/](generated_project/) directory for a complete example.

---

## 🎯 How It Works

### Stage 1: Planning 📐

The **Planner Agent** receives your natural language requirement and produces:

```python
Plan(
    name: str,              # Project name
    description: str,       # Detailed description
    techstack: str,        # Technology choices
    features: List[str],   # Feature breakdown
    files: List[File]      # Files to create with purposes
)
```

### Stage 2: Architecture 🏗️

The **Architect Agent** transforms the Plan into executable tasks:

```python
TaskPlan(
    implementation_steps: List[ImplementationTask]  # Ordered, dependency-aware tasks
)
```

Each `ImplementationTask` contains:
- Detailed description of what to implement
- Target filepath
- Variable/function/class names to define
- Integration details with other modules

### Stage 3: Code Generation 💻

The **Coder Agent** uses a ReAct pattern to:
1. Read existing files to understand current state
2. Execute the implementation task
3. Use tools: `read_file`, `write_file`, `list_files`, `get_current_directory`
4. Iterate through tasks until completion

---

## 🎨 Web UI Features

### Create Project Tab
- Describe your project with detailed requirements
- Quick-access example templates
- Real-time progress tracking
- Project plan summary with metrics

### View Results Tab
- Workflow status and step completion tracking
- Implementation task breakdown
- Task dependencies and descriptions

### Project Files Tab
- File browser with syntax highlighting
- Support for HTML, CSS, JavaScript, Python, JSON, Markdown
- File size and line count metrics
- Easy file exploration

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
```

### Streamlit Configuration

Edit `~/.streamlit/config.toml` for UI customization:

```toml
[theme]
primaryColor = "#667eea"
backgroundColor = "#f5f7fa"

[client]
showErrorDetails = true
```

### Agent Parameters

In [agent/graph.py](agent/graph.py):

```python
llm = ChatGroq(model="openai/gpt-oss-120b")  # Switch models here
```

---

## 📁 Project Structure

```
intellidev/
├── agent/
│   ├── graph.py          # LanGraph workflow definition
│   ├── prompts.py        # Agent system prompts
│   ├── states.py         # Pydantic state models
│   ├── tools.py          # File I/O tools
│   └── __init__.py
├── generated_project/    # Output directory for generated projects
│   ├── index.html
│   ├── script.js
│   ├── styles.css
│   └── README.md
├── streamlit_app.py      # Web UI
├── main.py              # CLI entry point
├── pyproject.toml       # Dependencies
├── .env                 # API keys (not in version control)
├── .gitignore
├── .python-version      # Python 3.12
└── README.md           # This file
```

---

## 🛠️ Development

### Running Tests

```bash
# Add your test framework here
pytest tests/
```

### Code Style

We follow PEP 8 conventions. Format code with:

```bash
black agent/ *.py
isort agent/ *.py
```

### Adding Custom Agents

1. Create a new agent function in [agent/graph.py](agent/graph.py)
2. Add it to the StateGraph
3. Define edges to/from other agents
4. Update [agent/states.py](agent/states.py) with new state models

---

## 🐛 Troubleshooting

### Issue: "GROQ_API_KEY not found"
**Solution:** Ensure your `.env` file is in the project root with a valid API key.

### Issue: Path validation errors during code generation
**Solution:** The project uses path sandboxing for security. All files must be within `generated_project/`.

### Issue: Streamlit app crashes on file access
**Solution:** Check that the `generated_project/` directory exists and has write permissions.

### Issue: LLM returning incomplete responses
**Solution:** Increase `recursion_limit` when invoking the agent:
```python
agent.invoke({"user_prompt": "..."}, {"recursion_limit": 200})
```

---

## 📚 Dependencies

- **LangChain** – LLM orchestration and tool calling
- **LanGraph** – State machine and agent workflow
- **Groq** – Fast LLM inference
- **Pydantic** – Data validation and structured outputs
- **Streamlit** – Web UI framework
- **python-dotenv** – Environment variable management

---

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Setup

```bash
git clone https://github.com/yourusername/intellidev.git
cd intellidev
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

---

## 📝 License

This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built with [LangChain](https://langchain.com/) and [LanGraph](https://langchain-ai.github.io/langgraph/)
- Powered by [Groq](https://groq.com/) for fast LLM inference
- UI built with [Streamlit](https://streamlit.io/)

---

## 🗺️ Roadmap

- [ ] Support for more project templates (React, Vue, Django, FastAPI)
- [ ] Real-time streaming of generated code to UI
- [ ] Project version control integration
- [ ] Team collaboration features
- [ ] Cost estimation and optimization
- [ ] Custom agent creation UI
- [ ] Project templates library
- [ ] CI/CD pipeline generation

---

**Built with ❤️ by Udit**
