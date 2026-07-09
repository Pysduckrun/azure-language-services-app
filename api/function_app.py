import json
import logging
import azure.functions as func
from services.azure_language import AzureLanguageService

app = func.FunctionApp(http_auth_level=func.AuthLevel.ANONYMOUS)
azure_service = AzureLanguageService()

@app.route(route="detect-language", methods=[func.HttpMethod.POST])
def detect_language(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        text = req_body.get("text", "").strip() if req_body else ""
        if not text:
            return func.HttpResponse(json.dumps({"error": "Please provide non-empty 'text' in request body."}), status_code=400, mimetype="application/json")
        result = azure_service.detect_language(text)
        return func.HttpResponse(json.dumps(result), status_code=200, mimetype="application/json")
    except Exception as e:
        logging.error(f"Function detect-language error: {e}")
        return func.HttpResponse(json.dumps({"error": str(e)}), status_code=500, mimetype="application/json")

@app.route(route="redact-pii", methods=[func.HttpMethod.POST])
def redact_pii(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        text = req_body.get("text", "").strip() if req_body else ""
        if not text:
            return func.HttpResponse(json.dumps({"error": "Please provide non-empty 'text' in request body."}), status_code=400, mimetype="application/json")
        result = azure_service.redact_pii(text)
        return func.HttpResponse(json.dumps(result), status_code=200, mimetype="application/json")
    except Exception as e:
        logging.error(f"Function redact-pii error: {e}")
        return func.HttpResponse(json.dumps({"error": str(e)}), status_code=500, mimetype="application/json")

@app.route(route="summarize", methods=[func.HttpMethod.POST])
def summarize(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        text = req_body.get("text", "").strip() if req_body else ""
        if not text:
            return func.HttpResponse(json.dumps({"error": "Please provide non-empty 'text' in request body."}), status_code=400, mimetype="application/json")
        result = azure_service.summarize(text)
        return func.HttpResponse(json.dumps(result), status_code=200, mimetype="application/json")
    except Exception as e:
        logging.error(f"Function summarize error: {e}")
        return func.HttpResponse(json.dumps({"error": str(e)}), status_code=500, mimetype="application/json")

@app.route(route="analyze", methods=[func.HttpMethod.POST])
def analyze(req: func.HttpRequest) -> func.HttpResponse:
    try:
        req_body = req.get_json()
        text = req_body.get("text", "").strip() if req_body else ""
        if not text:
            return func.HttpResponse(json.dumps({"error": "Please provide non-empty 'text' in request body."}), status_code=400, mimetype="application/json")
        result = azure_service.analyze_review(text)
        return func.HttpResponse(json.dumps(result), status_code=200, mimetype="application/json")
    except Exception as e:
        logging.error(f"Function analyze error: {e}")
        return func.HttpResponse(json.dumps({"error": str(e)}), status_code=500, mimetype="application/json")
