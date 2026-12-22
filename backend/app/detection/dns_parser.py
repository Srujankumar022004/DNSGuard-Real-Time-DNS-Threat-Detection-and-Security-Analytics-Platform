from datetime import datetime, timezone
from scapy.all import DNS, IP, IPv6, UDP


def parse_dns_packet(packet):
    if DNS not in packet or UDP not in packet:
        return None

    dns = packet[DNS]
    udp = packet[UDP]

    if IP in packet:
        network = packet[IP]
    elif IPv6 in packet:
        network = packet[IPv6]
    else:
        return None

    if not dns.qd or dns.qdcount != 1:
        return None

    question = dns.qd[0]

    domain = question.qname.decode(
        errors="replace"
    ).rstrip(".").lower()

    answers = []

    if dns.qr == 1 and dns.an:
        for record in dns.an:
            if record.type in (1, 28):
                answers.append({
                    "ip": str(record.rdata),
                    "ttl": int(record.ttl),
                    "type": int(record.type)
                })

    return {
        "timestamp": datetime.fromtimestamp(
            float(packet.time),
            tz=timezone.utc
        ).isoformat(),
        "source_ip": network.src,
        "destination_ip": network.dst,
        "source_port": int(udp.sport),
        "destination_port": int(udp.dport),
        "transaction_id": int(dns.id),
        "domain": domain,
        "query_type": int(question.qtype),
        "query_class": int(question.qclass),
        "packet_type": (
            "RESPONSE" if dns.qr == 1 else "QUERY"
        ),
        "response_code": int(dns.rcode),
        "answer_count": int(dns.ancount or 0),
        "answers": answers
    }
