from pydantic import BaseModel, Field, ConfigDict
from typing import Optional

class File(BaseModel):
    path: str = Field(description="The file path which will be created or modified.")
    purpose: str = Field(description="The purpose of the file. e.g., 'This file handles user authentication.', 'This file contains utility functions for data processing.', etc.")


class Plan(BaseModel):
    name: str = Field(description="The name of the app to be built.")
    description: str = Field(description="A detailed description of the app to be built. e.g., 'A web application that allows users to track their fitness goals and monitor progress over time.'")
    techstack: str = Field(description="The technology stack to be used for the app. e.g., 'React', 'python', 'javascript', 'Django', 'Flask', 'Node.js', etc.")
    features: list[str] = Field(description="A list of features to be included in the app. e.g., 'User authentication', 'Profile management', 'Data visualization dashboard', etc.")
    files: list[File] = Field(description="A list of files to be created or modified for the app each with its 'path' and 'purpose'.")


class ImplementationTask(BaseModel):
    task_description: str = Field(description="A detailed description of the implementation task. e.g., 'Implement user authentication using JWT tokens, including login and registration endpoints.', 'Define the User model with fields for username, email, and password hash.', etc.")
    filepath: str = Field(description="The file path where this task will be implemented or modified.")

class TaskPlan(BaseModel):
    implementation_steps: list[ImplementationTask] = Field(description="A list of implementation tasks derived from the project plan.")
    model_config = ConfigDict(extra="allow")


class CoderState(BaseModel):
    task_plan: TaskPlan = Field(description="The plan for the task to be implemented")
    current_step_idx: int = Field(0, description="The index of the current step in the implementation steps")
    current_file_content: Optional[str] = Field(None, description="The content of the file currently being edited or created")