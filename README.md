# Climbing Performance Intelligence System

An AI-powered system for analyzing climbing journal entries and providing personalized performance recommendations. Built on top of LightRAG - a powerful Retrieval-Augmented Generation (RAG) system that combines knowledge graphs with vector embeddings.

## Overview

This is a complete fork of LightRAG enhanced with specialized capabilities for climbing performance analysis. It processes natural language journal entries to extract structured data about climbing sessions, discovers patterns in performance, and generates personalized recommendations.

## Features

### 🧗 Natural Language Journal Processing
- Write journal entries in free-form text
- AI automatically extracts grades, nutrition, training, and performance data
- No forms or structured input required

### 🤖 Intelligent Entity Extraction
- Recognizes climbing grades (V-scale, YDS, French)
- Identifies nutrition timing and types
- Extracts training activities and their impact
- Captures emotional and physical states

### 📊 Pattern Discovery
- Correlates nutrition with performance outcomes
- Identifies optimal training patterns
- Discovers personal success factors
- Cross-user pattern analysis for similar climbers

### 💡 Personalized Recommendations
- Context-aware advice (pre-climb, post-climb, training)
- Evidence-based suggestions from your data
- Insights from similar climbers
- Real-time recommendation updates

## Architecture

### Core Components

1. **Supabase Integration** (`supabase_lightrag_integration.py`)
   - Multi-tenant data management
   - Real-time updates
   - Row-level security

2. **Journal Processor** (`journal_processor.py`)
   - Dual extraction: regex + AI
   - Climbing-specific entity recognition
   - Validation against user history

3. **API Endpoints** (`api_endpoints.py`)
   - RESTful API for all operations
   - Streaming insights
   - Analytics queries

4. **Custom Prompts** (`climbing_prompts.py`)
   - Specialized for climbing terminology
   - Optimized extraction patterns
   - User-friendly guidelines

## Database Schema

The system uses Supabase (PostgreSQL) with the following main tables:

- `users` - User profiles with biometrics and climbing data
- `journal_entries` - Raw journal text
- `extracted_sessions` - AI-processed session data
- `nutrition_events` - Food and timing information
- `training_activities` - Training correlation data
- `performance_outcomes` - Climbing results
- `discovered_patterns` - AI-discovered correlations
- `recommendations` - Personalized advice

## Setup

### Prerequisites
- Python 3.8+
- Supabase account
- OpenAI API key
- LightRAG installed

### Installation

1. Set up Supabase database:
```bash
# Run the schema.sql in your Supabase SQL editor
```

2. Configure environment variables:
```bash
export SUPABASE_URL="your-supabase-url"
export SUPABASE_KEY="your-supabase-key"
export OPENAI_API_KEY="your-openai-key"
```

3. Install dependencies:
```bash
pip install lightrag supabase fastapi uvicorn
```

4. Deploy Supabase Edge Functions:
```bash
supabase functions deploy process-journal
supabase functions deploy get-recommendations
```

5. Start the API server:
```bash
python api_endpoints.py
```

## Usage

### Submit a Journal Entry

```python
POST /journal/submit
{
  "user_id": "user-uuid",
  "journal_text": "Had a great session today! Ate a banana 30 mins before..."
}
```

### Get Recommendations

```python
POST /recommendations
{
  "user_id": "user-uuid",
  "context": "pre-climb",
  "specific_query": "What should I eat before projecting?"
}
```

### Discover Patterns

```python
POST /patterns/discover
{
  "user_id": "user-uuid",
  "time_window_days": 30,
  "pattern_types": ["nutrition", "training"]
}
```

## Journal Writing Guidelines

Users are encouraged to write naturally about:
- Grades attempted and completed
- Pre-session nutrition and timing
- Physical and mental state
- Training activities
- Environmental conditions
- What contributed to success or failure

## Technologies Used

- **LightRAG** - Knowledge graph and RAG capabilities
- **Supabase** - Database and real-time features
- **FastAPI** - REST API framework
- **OpenAI GPT-4** - Entity extraction and analysis
- **TypeScript** - Edge functions
- **Python** - Core processing logic

## Future Enhancements

- [ ] Mobile app interface
- [ ] Wearable device integration
- [ ] Video analysis of climbing technique
- [ ] Social features for training partners
- [ ] Advanced predictive modeling
- [ ] Export training plans

## Contributing

Contributions are welcome! Please submit issues and pull requests.

## License

MIT License