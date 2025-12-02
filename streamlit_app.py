import streamlit as st
import json
from pathlib import Path
from agent.graph import agent
from agent.tools import init_project_root

# Set page config
st.set_page_config(
    page_title="IntelliDev",
    page_icon="🚀",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Custom CSS
st.markdown("""
<style>
    .main {
        padding: 2rem;
    }
    .stTabs [data-baseweb="tab-list"] button [data-testid="stMarkdownContainer"] p {
        font-size: 1.1rem;
    }
    .header-container {
        text-align: center;
        margin-bottom: 2rem;
        padding: 2rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 10px;
        color: white;
    }
    .status-box {
        padding: 1rem;
        border-radius: 8px;
        margin: 1rem 0;
    }
    .status-success {
        background-color: #d4edda;
        border: 1px solid #c3e6cb;
        color: #155724;
    }
    .status-info {
        background-color: #d1ecf1;
        border: 1px solid #bee5eb;
        color: #0c5460;
    }
</style>
""", unsafe_allow_html=True)

# Initialize session state
if "execution_state" not in st.session_state:
    st.session_state.execution_state = None
if "output_log" not in st.session_state:
    st.session_state.output_log = []
if "project_path" not in st.session_state:
    st.session_state.project_path = None

# Header
st.markdown("""
<div class="header-container">
    <h1>🚀 IntelliDev - AI Engineering Project Planner</h1>
    <p>Automatically generate and implement full-stack projects with AI agents</p>
</div>
""", unsafe_allow_html=True)

# Sidebar
with st.sidebar:
    st.header("⚙️ Configuration")
    
    recursion_limit = st.slider(
        "Recursion Limit",
        min_value=10,
        max_value=500,
        value=100,
        step=10,
        help="Maximum iterations for the agent workflow"
    )
    
    st.divider()
    
    st.subheader("📊 Session Info")
    if st.session_state.project_path:
        st.success(f"Project: {st.session_state.project_path}")
    else:
        st.info("No project generated yet")
    
    if st.session_state.output_log:
        st.subheader("📝 Execution Log")
        for i, log in enumerate(st.session_state.output_log[-5:], 1):
            st.caption(f"{i}. {log[:50]}...")

# Main content
tab1, tab2, tab3 = st.tabs(["🎯 Create Project", "📋 View Results", "📁 Project Files"])

with tab1:
    st.header("Create a New Project")
    
    col1, col2 = st.columns([3, 1])
    
    with col1:
        user_prompt = st.text_area(
            "Describe your project",
            height=200,
            placeholder="Example: Build a colorful modern todo app in HTML, CSS, and JavaScript with local storage support, dark mode toggle, and animated task transitions.",
            help="Provide a detailed description of the project you want to build"
        )
    
    with col2:
        st.markdown("### 💡 Examples")
        examples = [
            "Todo App",
            "Chat Bot",
            "Weather App",
            "Portfolio",
            "Blog"
        ]
        for example in examples:
            if st.button(example, use_container_width=True):
                user_prompt = example
    
    st.divider()
    
    col1, col2, col3 = st.columns([1, 1, 1])
    
    with col2:
        submit_button = st.button(
            "🚀 Generate Project",
            type="primary",
            use_container_width=True,
            key="submit_btn"
        )
    
    if submit_button:
        if not user_prompt.strip():
            st.error("❌ Please enter a project description")
        else:
            st.session_state.output_log.append(f"Starting: {user_prompt[:50]}")
            
            with st.spinner("🔄 Initializing project environment..."):
                project_path = init_project_root()
                st.session_state.project_path = project_path
            
            progress_bar = st.progress(0)
            status_placeholder = st.empty()
            output_placeholder = st.empty()
            
            stages = [
                "📐 Planning architecture...",
                "🏗️ Designing system...",
                "💻 Generating code...",
                "✅ Finalizing project..."
            ]
            
            try:
                for i, stage in enumerate(stages):
                    status_placeholder.info(stage)
                    progress_bar.progress((i + 1) / len(stages))
                
                with st.spinner("⏳ Executing agent workflow..."):
                    result = agent.invoke(
                        {"user_prompt": user_prompt},
                        {"recursion_limit": recursion_limit}
                    )
                
                st.session_state.execution_state = result
                status_placeholder.success("✅ Project generated successfully!")
                progress_bar.progress(1.0)
                
                # Display summary
                if "plan" in result:
                    with st.expander("📋 Project Plan", expanded=True):
                        plan = result["plan"]
                        col1, col2 = st.columns(2)
                        with col1:
                            st.metric("Project Name", plan.name if hasattr(plan, 'name') else "N/A")
                            st.metric("Tech Stack", plan.techstack if hasattr(plan, 'techstack') else "N/A")
                        with col2:
                            features_count = len(plan.features) if hasattr(plan, 'features') else 0
                            files_count = len(plan.files) if hasattr(plan, 'files') else 0
                            st.metric("Features", features_count)
                            st.metric("Files to Create", files_count)
                        
                        if hasattr(plan, 'description'):
                            st.write("**Description:**", plan.description)
                        
                        if hasattr(plan, 'features'):
                            st.write("**Features:**")
                            for feature in plan.features:
                                st.write(f"• {feature}")
                
            except Exception as e:
                st.error(f"❌ Error: {str(e)}")
                with st.expander("Error Details"):
                    st.code(str(e))

with tab2:
    st.header("Project Results")
    
    if st.session_state.execution_state is None:
        st.info("👉 Generate a project first using the 'Create Project' tab")
    else:
        result = st.session_state.execution_state
        
        col1, col2 = st.columns(2)
        
        with col1:
            st.subheader("📊 Workflow Status")
            if "status" in result:
                st.success(f"Status: {result['status']}")
            if "coder_state" in result:
                coder_state = result["coder_state"]
                st.metric(
                    "Completed Steps",
                    f"{coder_state.current_step_idx}",
                    help="Number of implementation steps completed"
                )
        
        with col2:
            st.subheader("📁 Project Path")
            if st.session_state.project_path:
                st.code(st.session_state.project_path)
        
        st.divider()
        
        # Display detailed results
        if "task_plan" in result:
            task_plan = result["task_plan"]
            st.subheader("📝 Implementation Tasks")
            
            for i, task in enumerate(task_plan.implementation_steps, 1):
                with st.expander(f"Task {i}: {task.filepath}", expanded=False):
                    st.write("**Description:**")
                    st.write(task.task_description)
                    st.write("**File Path:**")
                    st.code(task.filepath)

with tab3:
    st.header("Generated Project Files")
    
    if st.session_state.project_path is None:
        st.info("👉 Generate a project first to view files")
    else:
        project_root = Path(st.session_state.project_path)
        
        if not project_root.exists():
            st.warning("Project directory not found")
        else:
            # List all files
            files = list(project_root.rglob("*"))
            file_list = [f for f in files if f.is_file()]
            
            if file_list:
                st.subheader(f"📁 Files ({len(file_list)})")
                
                # File browser
                selected_file = st.selectbox(
                    "Select a file to view",
                    options=[str(f.relative_to(project_root)) for f in file_list],
                    format_func=lambda x: x
                )
                
                if selected_file:
                    file_path = project_root / selected_file
                    
                    try:
                        with open(file_path, "r", encoding="utf-8") as f:
                            content = f.read()
                        
                        # Determine language for syntax highlighting
                        ext = file_path.suffix.lower()
                        language_map = {
                            ".py": "python",
                            ".js": "javascript",
                            ".html": "html",
                            ".css": "css",
                            ".json": "json",
                            ".md": "markdown",
                            ".txt": "text",
                        }
                        language = language_map.get(ext, "text")
                        
                        st.subheader(f"📄 {selected_file}")
                        st.code(content, language=language)
                        
                        # File info
                        col1, col2, col3 = st.columns(3)
                        with col1:
                            st.metric("Size", f"{len(content)} bytes")
                        with col2:
                            st.metric("Lines", len(content.split('\n')))
                        with col3:
                            st.metric("Type", ext or "No extension")
                    
                    except Exception as e:
                        st.error(f"Could not read file: {e}")
            else:
                st.info("No files generated yet")

# Footer
st.divider()
st.markdown("""
<div style="text-align: center; color: gray; padding: 2rem; font-size: 0.9rem;">
    <p>IntelliDev © 2024 | Powered by LangChain & LanGraph</p>
    <p>Using Claude Haiku 4.5 for code generation</p>
</div>
""", unsafe_allow_html=True)