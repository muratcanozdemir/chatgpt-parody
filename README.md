# Internal Chatbot parody
## Installation
Download uv and install python3.12 
`curl -LsSf https://astral.sh/uv/install.sh | sh`
`uv python install "3.12"`
`uv sync --all-extras`
`source .venv/bin/activate`
`cd src/chatgpt_parody`
`uvicorn main:app --reload --port 8000`
## Usage
- Enter your username
- API key is always `sk-demo`
- Type away
## Improvements
- Make it look better, worthy of an enterprise demo!