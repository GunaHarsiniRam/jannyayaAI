"""
JanNyaya AI — Knowledge Base Ingestion (FIXED)
- Fixed import paths (works from any CWD)
- Fixed deprecated langchain.text_splitter import
- Adds seed documents if knowledge-base dirs are empty
"""

import os
import sys

# Ensure backend and embeddings dirs are in path regardless of CWD
_HERE       = os.path.dirname(os.path.abspath(__file__))
_BACKEND    = os.path.normpath(os.path.join(_HERE, '..', '..', 'backend'))
_AI_ENGINE  = os.path.normpath(os.path.join(_HERE, '..'))

sys.path.insert(0, _BACKEND)
sys.path.insert(0, _AI_ENGINE)
sys.path.insert(0, _HERE)           # so `from vector_store import ...` works

from pathlib import Path
from typing import List
from langchain_core.documents import Document

# Fixed: use langchain_text_splitters (not deprecated langchain.text_splitter)
try:
    from langchain_text_splitters import RecursiveCharacterTextSplitter
except ImportError:
    from langchain.text_splitter import RecursiveCharacterTextSplitter

from embeddings.vector_store import add_documents_to_store, get_vector_store
from config.settings import settings

KB_BASE = os.path.normpath(os.path.join(_HERE, '..', '..', 'knowledge-base'))

KB_DIRS = [
    os.path.join(KB_BASE, "legal_acts"),
    os.path.join(KB_BASE, "case_laws"),
    os.path.join(KB_BASE, "procedures"),
    os.path.join(KB_BASE, "faqs"),
]

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=800,
    chunk_overlap=100,
    separators=["\n\n", "\n", ". ", " ", ""],
)


def load_text_files(directory: str) -> List[Document]:
    """Load all .txt and .md files from a directory."""
    docs = []
    base = Path(directory)
    if not base.exists():
        print(f"  [SKIP] Not found: {base}")
        return docs

    for file_path in base.rglob("*"):
        if file_path.suffix in (".txt", ".md"):
            try:
                text = file_path.read_text(encoding="utf-8", errors="ignore")
                if not text.strip():
                    continue
                category = base.name
                chunks = text_splitter.split_text(text)
                for chunk in chunks:
                    docs.append(Document(
                        page_content=chunk,
                        metadata={
                            "source":   str(file_path),
                            "category": category,
                            "filename": file_path.name,
                        }
                    ))
            except Exception as e:
                print(f"  [ERROR] {file_path}: {e}")
    return docs


def ingest_knowledge_base():
    print("🚀 Starting JanNyaya AI knowledge base ingestion...")
    all_docs: List[Document] = []

    for kb_dir in KB_DIRS:
        print(f"  📂 {os.path.basename(kb_dir)}")
        docs = load_text_files(kb_dir)
        print(f"     ✅ {len(docs)} chunks")
        all_docs.extend(docs)

    if not all_docs:
        print("\n⚠️  No external documents found — using built-in seed content...")
        all_docs = _get_seed_documents()

    print(f"\n📊 Total: {len(all_docs)} chunks")
    print("⚙️  Storing in ChromaDB (offline, no internet needed)...")

    ok = add_documents_to_store(all_docs)
    if ok:
        print(f"\n✅ Ingested {len(all_docs)} chunks into ChromaDB.")
    else:
        print("❌ Vector store unavailable. Check ChromaDB installation.")


def _get_seed_documents() -> List[Document]:
    seed_content = [
        ("legal_acts", "IPC Overview",
         """The Indian Penal Code (IPC) 1860 is the main criminal code of India.
Section 302: Murder — punishable with death or life imprisonment.
Section 378-390: Theft and robbery.
Section 415-420: Cheating and fraud — up to 7 years imprisonment.
Key citizen right: Every accused person is presumed innocent until proven guilty.
Right to remain silent is protected under Article 20(3) of the Constitution.
Right to legal representation at every stage of criminal proceedings."""),

        ("legal_acts", "CrPC Rights",
         """Code of Criminal Procedure (CrPC) 1973:
Section 41: Police cannot arrest without warrant for non-cognizable offences.
Section 50: Arrested person MUST be informed of grounds of arrest.
Section 57: Cannot be detained beyond 24 hours without magistrate's order.
Section 167: Right to default bail after 60/90 days if chargesheet not filed.
Section 438: Anticipatory bail — apply BEFORE arrest in Sessions Court or High Court.
Right to be produced before magistrate within 24 hours of arrest."""),

        ("procedures", "FIR Filing",
         """How to file a First Information Report (FIR):
1. Go to the nearest police station where the offence occurred.
2. You can give complaint verbally — police must write it down.
3. Police CANNOT refuse to register FIR for cognizable offences.
4. If refused: complain to SP or file complaint before Magistrate (Section 156(3) CrPC).
5. Get a FREE copy of FIR immediately — this is your legal right.
6. Zero FIR: Can be filed at ANY police station regardless of jurisdiction.
Preserve all evidence before filing. Note exact date, time, location."""),

        ("legal_acts", "Property & Tenant Law",
         """Property and Rental Laws in India:
Transfer of Property Act 1882 governs property transactions.
Landlord rights: Receive rent on time, evict for valid legal grounds with notice.
Tenant rights: Peaceful possession, basic amenities, protection from unlawful eviction.
Rental agreement must be registered if period exceeds 11 months.
If tenant does illegal activity WITHOUT landlord's knowledge:
- Landlord is generally NOT criminally responsible.
- Must report to police immediately upon discovery.
- Keep rental agreement, tenant ID proof, rent receipts.
- Do NOT destroy any evidence."""),

        ("legal_acts", "Labour Rights",
         """Labour Rights in India:
Industrial Disputes Act 1947: Protection from unfair dismissal.
Payment of Wages Act 1936: Timely wage payment is mandatory.
Minimum Wages Act 1948: Employer cannot pay below state minimum wage.
If dismissed without notice: entitled to notice period pay.
Retrenchment compensation = 15 days wages per completed year of service.
File complaint with: Labour Commissioner, Labour Court, or Industrial Tribunal.
Unpaid salary: File complaint with Labour Commissioner immediately."""),

        ("legal_acts", "Consumer Protection",
         """Consumer Protection Act 2019:
Six consumer rights: safety, information, choice, be heard, redressal, education.
District Consumer Forum: Claims up to Rs. 1 crore.
State Commission: Rs. 1–10 crore.
National Commission: Above Rs. 10 crore.
Limitation period: 2 years from cause of action.
File online: edaakhil.nic.in
No fee for claims below Rs. 5 lakh (as per 2019 amendment)."""),

        ("procedures", "Legal Notice Response",
         """Received a legal notice? Steps to follow:
1. Do NOT panic. Read carefully multiple times.
2. Note: sender, demand, response deadline (usually 15–30 days).
3. Verify if the advocate is genuine (check Bar Council registration).
4. Do NOT ignore — non-response can be used against you in court.
5. Consult a lawyer BEFORE responding.
6. Gather all documents related to the subject.
Fake notice red flags: immediate payment demand, no case number, vague threats,
non-official payment methods, poor formatting."""),

        ("faqs", "Common Legal Questions",
         """Q: Can police arrest me without warrant?
A: Yes for cognizable (serious) offences. No for non-cognizable offences.

Q: What should I do if arrested?
A: Stay calm. Ask for reason. Inform family. Demand a legal aid lawyer.
Never sign anything without legal advice.

Q: Salary not paid for months — what can I do?
A: Send legal notice to employer. File complaint with Labour Commissioner.
File case in Labour Court under Payment of Wages Act.

Q: My employer fired me without notice — what are my rights?
A: Entitled to notice period pay or salary in lieu. Retrenchment compensation
if service > 1 year. File complaint with Labour Commissioner.

Q: I received a cheque bounce notice — what to do?
A: Under Section 138 NI Act you can file criminal complaint.
Send 15-day demand notice first. If unpaid, file complaint within 30 days.

Q: Someone occupying my land illegally — what to do?
A: File complaint with local police. File civil recovery suit.
Apply for injunction order from civil court."""),
    ]

    docs = []
    splitter = RecursiveCharacterTextSplitter(chunk_size=600, chunk_overlap=80)
    for category, title, content in seed_content:
        for chunk in splitter.split_text(content):
            docs.append(Document(
                page_content=chunk,
                metadata={"source": "seed", "category": category, "title": title}
            ))
    return docs


if __name__ == "__main__":
    ingest_knowledge_base()
