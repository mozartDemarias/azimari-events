"""
extract_events.py
------------------
Motor de extração de eventos automotivos do AZIMARI.

Fluxo (modular, cada etapa pode ser testada isoladamente):

    1. fetch_raw_posts_from_apify()  -> busca legendas brutas do Instagram (mockado por ora)
    2. extract_event_with_llm(texto) -> envia o texto para o Groq e recebe JSON estruturado
    3. save_event_to_firestore(dados)-> salva o JSON validado na coleção `car_events`
"""

import os
import json
from datetime import datetime, timezone
from dotenv import load_dotenv

load_dotenv()  # carrega variáveis do arquivo .env 

# =========================================================================
# 1) COLETA BRUTA (APIFY) — MOCKADO POR ENQUANTO
# =========================================================================

APIFY_API_TOKEN = os.getenv("APIFY_API_TOKEN")

from apify_client import ApifyClient

# ... (Mantenha os imports e o load_dotenv lá no topo do arquivo) ...

def fetch_raw_posts_from_apify() -> list[dict]:
    """
    Busca as postagens mais recentes de uma lista de perfis do Instagram locais
    usando a API oficial do Apify.
    """
    token = os.getenv("APIFY_API_TOKEN")
    if not token:
        print("[Apify] ERRO: Token não encontrado no arquivo .env!")
        return []

    client = ApifyClient(token)
    
    # AQUI ESTÁ O SEU FILTRO LOCAL! 
    # Coloque os @ das páginas que divulgam os eventos da sua região.
    perfis_alvo = [
        "antigospernambuco" # Ex: uma página de carros de Recife
         # Ex: um clube que se encontra no Paiva
    ]
    
    print(f"[Apify] Iniciando extração real nos perfis: {perfis_alvo}...")

    # Prepara a configuração do robô do Apify (Actor: apify/instagram-profile-scraper)
    run_input = {
        "usernames": perfis_alvo,
        "resultsLimit": 3, # Pega apenas as 3 últimas fotos de cada perfil para economizar tempo/dinheiro
    }

    try:
        # Roda o Actor oficial de Instagram do Apify
        run = client.actor("apify/instagram-profile-scraper").call(run_input=run_input)
        
        # Verifica se o Apify retornou um dicionário ou um objeto mais recente
        if isinstance(run, dict):
            dataset_id = run.get("defaultDatasetId") or run.get("default_dataset_id")
        else:
            dataset_id = getattr(run, "defaultDatasetId", getattr(run, "default_dataset_id", None))

        posts_brutos = []
        # Puxa os dados que o robô conseguiu coletar
        for item in client.dataset(dataset_id).iterate_items():
            
            # O Apify retorna o Perfil inteiro. Vamos pegar a lista de posts dele:
            posts_do_perfil = item.get("latestPosts", [])
            
            # Agora vasculhamos cada post individualmente
            for post in posts_do_perfil:
                legenda = post.get("caption")
                
                # Filtra para pegar apenas postagens que tenham texto
                if legenda:
                    posts_brutos.append({
                        "post_id": post.get("id"),
                        "caption": legenda
                    })
                    
        return posts_brutos

    except Exception as exc:
        print(f"[Apify] Erro ao buscar dados reais: {exc}")
        return []


# =========================================================================
# 2) EXTRAÇÃO ESTRUTURADA VIA GROQ (LLM)
# =========================================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

SYSTEM_PROMPT = """Você é um extrator de dados especializado em eventos automotivos.

Você receberá o texto bruto da legenda de um post do Instagram. Sua tarefa é
identificar se o texto descreve um evento automotivo e retornar SOMENTE um
objeto JSON válido, sem nenhum texto adicional, sem markdown, sem ```json,
contendo EXATAMENTE estas chaves:

{
  "event_name": string,   // nome/título do evento
  "date": string,         // data no formato "YYYY-MM-DD" (se o ano não for citado, use o ano atual)
  "time": string,         // horário no formato "HH:MM" (24h). Se não houver, use ""
  "location": string,     // local do evento (bairro/cidade/estado, o mais completo possível)
  "is_formal": boolean    // true se for evento oficial (exposição com ingresso); false se for encontro informal
}

Se o texto não descrever um evento automotivo, retorne:
{"event_name": null, "date": null, "time": null, "location": null, "is_formal": null}

Responda APENAS com o objeto JSON.
"""

def extract_event_with_llm(raw_text: str) -> dict | None:
    """
    Envia o texto bruto para o Groq e retorna um dicionário estruturado.
    Retorna None se não for um evento ou houver erro.
    """
    raw_json = _call_groq(raw_text)

    if raw_json is None:
        return None

    try:
        data = json.loads(raw_json)
    except json.JSONDecodeError:
        print("[Groq] ERRO: resposta do modelo não é um JSON válido:")
        print(raw_json)
        return None

    if not data.get("event_name"):
        return None

    # Garante que as chaves existam
    expected_keys = ["event_name", "date", "time", "location", "is_formal"]
    for key in expected_keys:
        data.setdefault(key, "" if key != "is_formal" else False)

    return data


def _call_groq(raw_text: str) -> str | None:
    """
    Chamada real à API do Groq.
    """
    try:
        from groq import Groq

        # Inicializa o cliente usando a chave do .env
        client = Groq(api_key=GROQ_API_KEY)

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile", # Modelo atualizado e ativo
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": raw_text},
            ],
            response_format={"type": "json_object"},
            temperature=0, # Mantém a resposta focada e consistente
        )
        return response.choices[0].message.content.strip()

    except Exception as exc:
        print(f"[Groq] Erro ao chamar a API: {exc}")
        return None


# =========================================================================
# 3) PERSISTÊNCIA NO FIRESTORE (firebase-admin)
# =========================================================================

# Atualizado para o nome de arquivo que criamos anteriormente
FIREBASE_SERVICE_ACCOUNT_PATH = os.getenv(
    "FIREBASE_SERVICE_ACCOUNT_PATH", "firebase-admin.json"
)

_firestore_client = None 

def _get_firestore_client():
    """
    Inicializa o cliente do Firestore via firebase-admin.
    """
    global _firestore_client

    if _firestore_client is not None:
        return _firestore_client

    import firebase_admin
    from firebase_admin import credentials, firestore

    if not firebase_admin._apps:
        cred = credentials.Certificate(FIREBASE_SERVICE_ACCOUNT_PATH)
        firebase_admin.initialize_app(cred)

    _firestore_client = firestore.client()
    return _firestore_client


def save_event_to_firestore(event_data: dict) -> str | None:
    """
    Salva o evento processado na coleção `car_events` do Firestore.
    """
    try:
        db = _get_firestore_client()

        doc_data = {
            **event_data,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        doc_ref = db.collection("car_events").add(doc_data)
        doc_id = doc_ref[1].id
        print(f"[Firestore] Evento salvo com sucesso. ID: {doc_id}")
        return doc_id

    except Exception as exc:
        print(f"[Firestore] Erro ao salvar evento: {exc}")
        return None


# =========================================================================
# ORQUESTRAÇÃO DO PIPELINE
# =========================================================================

def run_pipeline() -> None:
    """
    Executa o fluxo: Apify -> Groq -> Firestore.
    """
    posts = fetch_raw_posts_from_apify() # <--- Agora chamamos ela vazia
    print(f"[Pipeline] {len(posts)} post(s) recebido(s).\n")

    for post in posts:
        caption = post.get("caption", "")
        print(f"--- Processando post {post.get('post_id')} ---")
        print(caption[:80] + ("..." if len(caption) > 80 else ""))

        event_data = extract_event_with_llm(caption)

        if event_data is None:
            print("[Pipeline] Não é um evento automotivo, ou falha no parsing. Pulando.\n")
            continue

        # --- NOVO FILTRO DE DATA ---
        event_date_str = event_data.get("date")
        if event_date_str:
            try:
                # Transforma o texto "YYYY-MM-DD" em uma data real no Python
                event_date = datetime.strptime(event_date_str, "%Y-%m-%d").date()
                today = datetime.now().date()
                
                # Barra o evento se a data já tiver passado
                if event_date < today:
                    print(f"[Pipeline] Evento no passado ({event_date_str}). Ignorando post.\n")
                    continue
            except ValueError:
                # Se o LLM errar o formato da data, deixamos passar para não travar o loop
                pass
        # ---------------------------

        print(f"[Pipeline] Evento extraído: {event_data}")
        save_event_to_firestore(event_data)
        print()


if __name__ == "__main__":
    run_pipeline()