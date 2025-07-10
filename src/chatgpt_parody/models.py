import time
import random

LLM_FLAVORS = [
    lambda msg: f"As a large language model, I believe '{msg}' is quite interesting.",
    lambda msg: f"Based on my training data up to 2023, here's what I found: {msg.capitalize()}",
    lambda msg: f"[LLM Parody] {msg[::-1]} (Just kidding, here's your answer: {msg})",
    lambda msg: f"I'm sorry, but I can't help with that. Or can I? Actually, here's what I think: {msg.upper()}",
    lambda msg: f"Certainly! According to (TotallyFakeSource, 2023): {msg.lower()}",
    lambda msg: f"Processing... Hmm... {''.join(random.sample(msg, len(msg)))}",
]

def sample_llm_parody_response(model, user_msg, system_prompt="", temperature=0.5):
    # Use system prompt and temperature to influence output
    if system_prompt:
        user_msg = f"{system_prompt.strip()} | {user_msg.strip()}"
    # Temperature = more random/silly
    flavor = random.choice(LLM_FLAVORS) if random.random() < temperature else LLM_FLAVORS[0]
    return flavor(user_msg)

def query_model(model: str, messages: list, api_key: str = None, system_prompt: str = "", temperature: float = 0.5):
    if api_key != "sk-demo":
        return "[Invalid or missing API key]"

    time.sleep(random.uniform(0.2, 0.8))

    last_msg = messages[-1]["content"] if messages else ""

    # Give each model its own style
    if model == "llama2":
        tag = "🦙 (llama2)"
    elif model == "mistral":
        tag = "🌬️ (mistral)"
    elif model == "vicuna":
        tag = "🦙 (vicuna)"
    else:
        tag = "(Unknown Model)"

    llm_text = sample_llm_parody_response(model, last_msg, system_prompt, temperature)

    # Sometimes, add an apology or a hallucinated citation
    if random.random() < 0.15:
        llm_text += "\n\nNote: As a parody language model, my information may be 102% fictional."
    if random.random() < 0.10:
        llm_text += "\n\n[Hallucinated Reference: Parody et al., 2023]"

    return f"{tag} [{api_key[:5]}***]: {llm_text}"
