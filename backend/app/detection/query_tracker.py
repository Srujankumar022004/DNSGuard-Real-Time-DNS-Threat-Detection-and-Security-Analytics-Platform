
import time
from datetime import datetime


class QueryTracker:

    def __init__(self, timeout=30, max_entries=10000):
        self.timeout = timeout
        self.max_entries = max_entries
        self.pending_queries = {}
        self.completed_queries = {}

    def make_key(self, data):
        if data["packet_type"] == "QUERY":
            client = (
                data["source_ip"],
                data["source_port"]
            )
            server = (
                data["destination_ip"],
                data["destination_port"]
            )
        else:
            client = (
                data["destination_ip"],
                data["destination_port"]
            )
            server = (
                data["source_ip"],
                data["source_port"]
            )

        return (
            client,
            server,
            data["transaction_id"],
            data["domain"],
            data["query_type"],
            data["query_class"]
        )

    def cleanup(self):
        now = time.monotonic()

        for cache in (
            self.pending_queries,
            self.completed_queries
        ):
            expired = [
                key for key, value in cache.items()
                if now - value["time"] > self.timeout
            ]

            for key in expired:
                cache.pop(key, None)

    def store(self, cache, key, value):
        if key not in cache:
            if len(cache) >= self.max_entries:
                oldest = next(iter(cache))
                cache.pop(oldest, None)

        cache[key] = value

    def answer_signature(self, data):
        return (
            data["response_code"],
            tuple(sorted(
                (answer["type"], answer["ip"])
                for answer in data["answers"]
            ))
        )

    def process(self, data):
        self.cleanup()

        key = self.make_key(data)
        now = time.monotonic()

        if data["packet_type"] == "QUERY":

            if key in self.pending_queries:
                return {
                    "status": "RETRANSMITTED_QUERY",
                    "domain": data["domain"]
                }

            self.completed_queries.pop(key, None)

            self.store(
                self.pending_queries,
                key,
                {
                    "time": now,
                    "data": data
                }
            )

            return {
                "status": "QUERY_REGISTERED",
                "domain": data["domain"]
            }

        signature = self.answer_signature(data)

        query = self.pending_queries.pop(key, None)

        if query is not None:

            query_time = datetime.fromisoformat(
                query["data"]["timestamp"]
            )

            response_time = datetime.fromisoformat(
                data["timestamp"]
            )

            latency = (
                response_time - query_time
            ).total_seconds() * 1000

            self.store(
                self.completed_queries,
                key,
                {
                    "time": now,
                    "signature": signature
                }
            )

            return {
                "status": "MATCHED_RESPONSE",
                "domain": data["domain"],
                "latency_ms": round(latency, 3),
                "answers": data["answers"]
            }

        previous = self.completed_queries.get(key)

        if previous is not None:

            if previous["signature"] == signature:
                return {
                    "status": "DUPLICATE_RESPONSE",
                    "domain": data["domain"]
                }

            return {
                "status": "CONFLICTING_RESPONSE",
                "domain": data["domain"],
                "reason": "Different answers for the same DNS transaction",
                "answers": data["answers"]
            }

        return {
            "status": "UNMATCHED_RESPONSE",
            "domain": data["domain"],
            "reason": "No matching DNS query"
        }
