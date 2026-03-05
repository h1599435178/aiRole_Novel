# AI Novel Writing Platform - Product Requirements Document

## 1. Project Overview
The AI Novel Writing Platform is a web-based application designed to assist authors in creating novels using AI. It leverages Dify RAG (Retrieval-Augmented Generation) to maintain context (characters, world settings) and generate consistent story content.

## 2. User Roles
- **Author**: The primary user who creates novels, manages characters, and uses AI to generate text.

## 3. Core Features

### 3.1 Novel Management
- **Create Novel**: Title, Description, Cover Image, Genre.
- **List Novels**: Grid/List view of existing projects.
- **Delete/Edit Novel Metadata**.
- **Export**: Export novel to txt/epub/pdf (Placeholder for now).

### 3.2 Chapter Management
- **Chapter List**: Reorderable list of chapters.
- **Create/Delete Chapters**.

### 3.3 Editor Interface
- **Rich Text/Markdown Editor**: Main writing area.
- **AI Assistant Sidebar**:
  - **Chat with AI**: Free-form chat.
  - **Continue Writing**: Generate next paragraph based on context.
  - **Rewrite**: Improve selected text.
  - **Brainstorm**: Generate plot twists or character ideas.

### 3.4 World Building (Context)
- **Character Profiles**: Name, Description, Personality, Relationships.
- **World Settings**: Locations, History, Magic Systems.
- **Sync to Dify**: Upload these contexts to Dify Knowledge Base (if applicable) or send as context in prompt.

### 3.5 Dify Integration Settings
- **API Configuration**: API Key, Base URL.
- **Model Selection**: Choose specific Dify App/Agent.

## 4. User Flow
1. **Landing**: User sees list of novels.
2. **Creation**: User clicks "New Novel", enters details.
3. **Workspace**: User enters the novel workspace.
   - Left Sidebar: Chapter navigation.
   - Center: Editor.
   - Right Sidebar: AI Tools & World Info.
4. **Writing**: User types or selects "AI Continue". System sends previous text + active world info to Dify.
5. **Dify Response**: Streamed back to editor.

## 5. UI/UX Requirements
- **Theme**: Clean, distraction-free writing environment. Dark/Light mode support.
- **Responsiveness**: Desktop-first, usable on tablets.
- **Feedback**: Loading states for AI generation.
