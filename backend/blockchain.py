import hashlib
import json
from datetime import datetime, timezone


def compute_hash(index: int, prev_hash: str, timestamp: str, data: dict) -> str:
    payload = json.dumps(
        {"index": index, "prev_hash": prev_hash, "timestamp": timestamp, "data": data},
        sort_keys=True, default=str,
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def make_block(index: int, prev_hash: str, data: dict, role: str, actor_id: str, actor_name: str) -> dict:
    ts = datetime.now(timezone.utc).isoformat()
    block = {
        "index": index,
        "prev_hash": prev_hash,
        "timestamp": ts,
        "role": role,
        "actor_id": actor_id,
        "actor_name": actor_name,
        "data": data,
    }
    block["hash"] = compute_hash(index, prev_hash, ts, data)
    return block


def verify_chain(blocks: list) -> dict:
    if not blocks:
        return {"valid": False, "reason": "Empty chain", "broken_at": None}
    sorted_blocks = sorted(blocks, key=lambda b: b["index"])
    for i, b in enumerate(sorted_blocks):
        expected = compute_hash(b["index"], b["prev_hash"], b["timestamp"], b["data"])
        if expected != b["hash"]:
            return {"valid": False, "reason": "Hash mismatch", "broken_at": b["index"]}
        if i == 0:
            if b["prev_hash"] != "0" * 64:
                return {"valid": False, "reason": "Genesis prev_hash invalid", "broken_at": 0}
        else:
            if b["prev_hash"] != sorted_blocks[i - 1]["hash"]:
                return {"valid": False, "reason": "prev_hash linkage broken", "broken_at": b["index"]}
    return {"valid": True, "reason": "Chain integrity verified", "blocks": len(sorted_blocks)}
