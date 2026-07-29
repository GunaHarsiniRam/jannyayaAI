"""
JanNyaya AI — Complete Feature Test Script
Run from project root: python test_jannyaya.py
"""

import requests
import json
import time

BASE = "http://localhost:8000"
results = []

def check(name, condition, detail=""):
    icon = "✅ PASS" if condition else "❌ FAIL"
    results.append((name, condition))
    print(f"  {icon}  {name}")
    if detail:
        print(f"          {detail[:100]}")

def section(title):
    print(f"\n{'='*50}")
    print(f"  {title}")
    print('='*50)

# ── Step 1: Login ──────────────────────────────────────────────────────────────
section("1. AUTHENTICATION")
try:
    r = requests.post(f"{BASE}/api/v1/auth/login",
        json={"email": "testuser@jannyaya.ai", "password": "Test@1234"}, timeout=10)
    data = r.json()
    TOKEN = data.get("access_token", "")
    check("Login returns token",     len(TOKEN) > 20)
    check("User ID present",         len(data.get("user_id","")) > 5)
    HEADERS = {"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"}
    HGET    = {"Authorization": f"Bearer {TOKEN}"}
    print(f"          Logged in as: {data.get('name')}")
except Exception as e:
    print(f"  ❌ Login failed: {e}")
    exit(1)

# ── Step 2: Profile ────────────────────────────────────────────────────────────
section("2. USER PROFILE")
me = requests.get(f"{BASE}/api/v1/users/me", headers=HGET).json()
check("GET /users/me", me.get("email") == "testuser@jannyaya.ai", me.get("email"))
stats = requests.get(f"{BASE}/api/v1/users/me/stats", headers=HGET).json()
check("GET /users/me/stats", "total_cases" in stats, str(stats))

# ── Step 3: AI Health ──────────────────────────────────────────────────────────
section("3. AI HEALTH CHECK")
ai = requests.get(f"{BASE}/api/health/ai", timeout=30).json()
check("AI Connected",   ai.get("status") == "AI connected", ai.get("status"))
check("Model is set",   len(ai.get("model","")) > 3,        ai.get("model"))
check("Test response",  len(ai.get("test_response","")) > 0, ai.get("test_response"))
print(f"          Provider: {ai.get('provider')} | Model: {ai.get('model')} | Response: {ai.get('test_response')}")

# ── Step 4: Legal Chat RAG ─────────────────────────────────────────────────────
section("4. LEGAL CHAT (RAG PIPELINE)")
print("  Testing: 'My employer has not paid salary for 3 months'")
r = requests.post(f"{BASE}/api/v1/legal/query", headers=HEADERS,
    json={"query": "My employer has not paid my salary for 3 months. What are my rights under Indian law?",
          "language": "en", "conversation_history": []}, timeout=60)
q = r.json()
is_real_ai = "configuration issue" not in q.get("answer","") and len(q.get("answer","")) > 100
check("Answer returned",        len(q.get("answer","")) > 50)
check("Real AI response",       is_real_ai, q.get("answer","")[:80])
check("Category detected",      q.get("legal_category","") == "Labour & Employment Law", q.get("legal_category"))
check("KB sources retrieved",   len(q.get("sources",[])) >= 1, f"sources: {len(q.get('sources',[]))}")
check("Session ID returned",    len(q.get("session_id","")) > 5)
print(f"\n  AI ANSWER PREVIEW:")
print(f"  {q.get('answer','')[:300]}...")

# ── Step 5: Risk Scanner ───────────────────────────────────────────────────────
section("5. LEGAL RISK SCANNER")
print("  Testing rental agreement with risky clauses")
r = requests.post(f"{BASE}/api/v1/legal/risk-scan", headers=HEADERS,
    json={"document_text": "Tenant may use property for any purpose. Landlord waives all rights. Rent at tenants discretion. No inspection allowed. Tenant may sublet without permission.",
          "document_type": "rental_agreement", "language": "en"}, timeout=60)
rs = r.json()
check("Overall risk returned",  len(rs.get("overall_risk","")) > 0, rs.get("overall_risk"))
check("Risk is HIGH",           rs.get("overall_risk") == "HIGH", rs.get("overall_risk"))
check("Risk items found",       len(rs.get("risks",[])) >= 2, f"issues: {len(rs.get('risks',[]))}")
check("Risk score > 0.5",       rs.get("risk_score",0) > 0.5, str(rs.get("risk_score")))
print(f"\n  RISK DETAILS:")
for risk in rs.get("risks",[])[:3]:
    print(f"  [{risk.get('risk_level')}] {risk.get('reason','')[:80]}")

# ── Step 6: Timeline Generator ─────────────────────────────────────────────────
section("6. CASE TIMELINE GENERATOR")
print("  Testing: Landlord-tenant dispute timeline")
r = requests.post(f"{BASE}/api/v1/legal/timeline", headers=HEADERS,
    json={"events_text": "I rented my house January 2024. Tenant moved in February 2024. Neighbors complained April 2024. Police contacted me June 2024 about illegal activities in property. Tenant fled June 2024.",
          "language": "en"}, timeout=60)
tl = r.json()
check("Events extracted",       len(tl.get("events",[])) >= 3, f"events: {len(tl.get('events',[]))}")
check("Current stage set",      len(tl.get("current_stage","")) > 10, tl.get("current_stage","")[:60])
check("Next step given",        len(tl.get("recommended_next_step","")) > 10)
print(f"\n  TIMELINE:")
for ev in tl.get("events",[]):
    print(f"  [{ev.get('date','?')}] {ev.get('event','')}")
print(f"  Stage: {tl.get('current_stage','')[:80]}")

# ── Step 7: Navigation Map ─────────────────────────────────────────────────────
section("7. LEGAL NAVIGATION MAP")
print("  Testing: Property owner innocent of tenant crime")
r = requests.post(f"{BASE}/api/v1/legal/navigation-map", headers=HEADERS,
    json={"situation": "My tenant used my rented property for illegal drug activities without my knowledge. Police have contacted me for questioning. I have all documents including rental agreement and tenant ID proof.",
          "language": "en"}, timeout=60)
nav = r.json()
check("Steps generated",        len(nav.get("steps",[])) >= 3, f"steps: {len(nav.get('steps',[]))}")
check("Legal category set",     len(nav.get("legal_category","")) > 3, nav.get("legal_category"))
check("Professional help flag", nav.get("professional_help_needed") == True)
check("Warnings provided",      len(nav.get("important_warnings",[])) >= 1)
print(f"\n  ROADMAP:")
for s in nav.get("steps",[]):
    print(f"  Step {s.get('step_number')}: {s.get('title')}")

# ── Step 8: Innocence Support ──────────────────────────────────────────────────
section("8. INNOCENCE SUPPORT ASSISTANT")
print("  Testing: Property owner with no knowledge of crime")
r = requests.post(f"{BASE}/api/v1/legal/innocence-support", headers=HEADERS,
    json={"situation": "My property was rented to a tenant who conducted drug-related illegal activities without my knowledge. Police contacted me. I have rental agreement, tenant ID proof, police verification, and rent receipts.",
          "relationship_to_issue": "property_owner", "language": "en"}, timeout=60)
inn = r.json()
check("Situation analysis",     len(inn.get("situation_analysis","")) > 100)
check("Documents to collect",   len(inn.get("documents_to_collect",[])) >= 1)
check("NOT declaring guilty",   "guilty" not in inn.get("situation_analysis","").lower()[:200])
check("NOT declaring innocent", "innocent" not in inn.get("situation_analysis","").lower()[:100])
print(f"\n  ANALYSIS:")
print(f"  {inn.get('situation_analysis','')[:300]}...")
print(f"\n  Docs to collect:")
for d in inn.get("documents_to_collect",[])[:4]:
    print(f"    - {d[:70]}")

# ── Step 9: Mental Wellness ────────────────────────────────────────────────────
section("9. MENTAL WELLNESS SUPPORT")
print("  Testing: User scared after police contact")
r = requests.post(f"{BASE}/api/v1/wellness/support", headers=HEADERS,
    json={"message": "Police contacted me about my rented property. I am very scared and cannot sleep. I had no idea what happened there. I feel helpless.",
          "stress_level": 9, "situation_type": "investigation", "language": "en"}, timeout=60)
w = r.json()
check("Support message returned",  len(w.get("support_message","")) > 100)
check("Action checklist >= 3",     len(w.get("action_checklist",[])) >= 3)
check("Professional resources",    len(w.get("professional_resources",[])) >= 2)
check("Breathing exercise",        len(w.get("breathing_exercise","")) > 10)
check("No medical advice",         "diagnos" not in w.get("support_message","").lower())
print(f"\n  SUPPORT MESSAGE:")
print(f"  {w.get('support_message','')[:300]}...")
print(f"\n  Resources: {', '.join(w.get('professional_resources',[])[:2])}")

# ── Step 10: Document Upload + Analysis ───────────────────────────────────────
section("10. DOCUMENT UPLOAD & AI ANALYSIS")
doc_text = """RENTAL AGREEMENT
Parties: Landlord (Owner) and Tenant (John Doe)
Date: January 1, 2024 | Property: 123 Main Street Chennai
Monthly Rent: Rs 15000 payable by 5th of each month
The Tenant may use the property for any purpose whatsoever without restriction.
The Landlord shall have no right to inspect the premises at any time.
Security Deposit: Rs 30000 (non-refundable under all circumstances)
Duration: 11 months from signing date"""

files = {"file": ("rental_agreement.txt", doc_text.encode(), "text/plain")}
r = requests.post(f"{BASE}/api/v1/documents/upload",
    headers={"Authorization": f"Bearer {TOKEN}"},
    files=files, timeout=30)
up = r.json()
doc_id = up.get("document_id","")
check("Document uploaded", len(doc_id) > 5, doc_id)
print(f"  Document ID: {doc_id}")
print(f"  Waiting 10s for background AI analysis...")
time.sleep(10)

r = requests.get(f"{BASE}/api/v1/documents/{doc_id}", headers=HGET, timeout=15)
doc = r.json()
check("Analysis completed",    doc.get("analysis_status") == "completed", doc.get("analysis_status"))
check("Document type detected",doc.get("document_type") == "rental_agreement", doc.get("document_type"))
check("Risk level assessed",   len(doc.get("overall_risk","")) > 0, doc.get("overall_risk"))
check("AI summary generated",  len(doc.get("summary","")) > 50)
check("Risk clauses found",    len(doc.get("risk_items",[])) >= 1, f"items: {len(doc.get('risk_items',[]))}")
print(f"\n  Document Type: {doc.get('document_type')} | Risk: {doc.get('overall_risk')}")
print(f"  Summary: {(doc.get('summary') or '')[:200]}...")
print(f"  Risk Items:")
for item in (doc.get("risk_items") or [])[:3]:
    print(f"    [{item.get('risk_level')}] {str(item.get('reason',''))[:70]}")

# ── Step 11: Case Management ───────────────────────────────────────────────────
section("11. CASE MANAGEMENT")
r = requests.post(f"{BASE}/api/v1/cases/", headers=HEADERS,
    json={"title":"Final Test Case","description":"Testing all systems","category":"property"})
c = r.json()
check("Create case", len(c.get("id","")) > 5, c.get("id"))
r2 = requests.post(f"{BASE}/api/v1/cases/{c['id']}/timeline", headers=HEADERS,
    json={"date":"June 2024","event":"System test event","description":"Automated test"})
c2 = r2.json()
check("Add timeline event", len(c2.get("timeline",[])) >= 1)
cl = requests.get(f"{BASE}/api/v1/cases/", headers=HGET).json()
check("List cases", cl.get("total",0) >= 1, f"total: {cl.get('total')}")

# ── Step 12: Frontend ──────────────────────────────────────────────────────────
section("12. FRONTEND")
fe = requests.get("http://localhost:3000", timeout=10)
check("Frontend HTTP 200", fe.status_code == 200)
check("HTML served",       "html" in fe.text.lower())

# ── Final Summary ──────────────────────────────────────────────────────────────
passed = sum(1 for _, ok in results if ok)
failed = sum(1 for _, ok in results if not ok)
total  = len(results)

print(f"\n{'='*50}")
print(f"  JANNYAYA AI — FINAL TEST RESULTS")
print(f"{'='*50}")
print(f"  PASSED : {passed}/{total}")
print(f"  FAILED : {failed}/{total}")
print()

if failed > 0:
    print("  FAILED TESTS:")
    for name, ok in results:
        if not ok:
            print(f"    ❌ {name}")
    print()

if failed == 0:
    print("  🎉 ALL TESTS PASSED — PLATFORM IS FULLY WORKING!")
else:
    print(f"  ⚠️  {failed} test(s) need attention")

print()
print("  RUNNING SERVICES:")
print("  Backend  : http://localhost:8000")
print("  Frontend : http://localhost:3000")
print("  API Docs : http://localhost:8000/docs")
print("  AI Model : llama-3.3-70b-versatile (Groq)")
print(f"{'='*50}")
