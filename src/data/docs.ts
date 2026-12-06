export interface DocSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  code?: { label: string; body: string };
  table?: { headers: string[]; rows: string[][] };
  callout?: string;
}

export interface DocContent {
  slug: string;
  title: string;
  description: string;
  lead: string;
  sections: DocSection[];
}

export const DOCS_EN: Record<string, DocContent> = {
  'getting-started': {
    slug: 'getting-started',
    title: 'Getting Started & Quickstart',
    description: 'Launch AetherMQ in 60 seconds, inspect the embedded Web Console, and verify multi-protocol messaging.',
    lead: 'AetherMQ ships as a single self-contained native binary with zero JVM or Erlang runtime dependencies. Follow these three steps to launch a full multi-protocol broker.',
    sections: [
      {
        heading: '1. Launch a Multi-Protocol Node',
        paragraphs: [
          'The primary listener (:5672) automatically sniffs AMQP 1.0, AMQP 0-9-1, AetherWire, STOMP, OpenWire, and MQTT on the exact same port. You can also bind dedicated industry-standard ports for MQTT (:1883), Kafka (:9092), IBM MQ FAP (:1414), and REST/Console (:9443).',
        ],
        code: {
          label: 'Shell · Start AetherMQ Broker',
          body: `aether-broker serve \\
  --shards 4 \\
  --memory-mb 1024 \\
  --data-dir ./aether-data \\
  --sync-mode async \\
  --bind 0.0.0.0:5672 \\
  --mqtt-bind 0.0.0.0:1883 \\
  --kafka-bind 0.0.0.0:9092 \\
  --rest-bind 0.0.0.0:9443 \\
  --auth-user admin \\
  --auth-pass 'ChangeMe!2026'`,
        },
      },
      {
        heading: '2. Publish & Consume Your First Message',
        paragraphs: [
          'Use the native REST v1 API, AMQP 0-9-1, AMQP 1.0, MQTT 5, or AetherWire. Every queue created via any protocol is immediately visible across all other protocols.',
        ],
        code: {
          label: 'Shell · Publish & Consume via REST v1',
          body: `# Publish a persistent JSON event with priority 7
curl -u admin:ChangeMe!2026 -X POST "http://127.0.0.1:9443/api/v1/queues/ORDER.IN/messages" \\
  -H "Content-Type: application/json" \\
  -H "X-Aether-Priority: 7" \\
  -d '{"orderId":"ORD-1001","amount":299.50}'

# Non-destructive Browse (inspect without consuming)
curl -u admin:ChangeMe!2026 "http://127.0.0.1:9443/api/v1/queues/ORDER.IN/messages?limit=5"

# Consume & Acknowledge
curl -u admin:ChangeMe!2026 -X DELETE "http://127.0.0.1:9443/api/v1/queues/ORDER.IN/messages"`,
        },
      },
      {
        heading: '3. Open the Embedded Web Console & SSH TUI',
        bullets: [
          'Web Console (10 bilingual modules): http://127.0.0.1:9443/console',
          'Prometheus Metrics: http://127.0.0.1:9443/metrics',
          'SSH Terminal TUI: aether-broker top --url http://127.0.0.1:9443 -u admin -p ChangeMe!2026',
          'Offline Config Validator: aether-broker ctl validate-config aether.json',
        ],
        callout: 'Tip: Pass --uds /tmp/aether.sock on Linux/macOS to enable zero-TCP-stack Unix Domain Socket transport reaching 15M+ msg/s on 4 vCPU.',
      },
    ],
  },
  protocols: {
    slug: 'protocols',
    title: '9 Protocols & Drop-in Migration',
    description: 'Connect existing RabbitMQ, Qpid JMS, IBM MQ, ActiveMQ, MQTT 5, and Kafka clients to AetherMQ without code changes.',
    lead: 'AetherMQ implements nine wire protocols directly over a unified Shared-Nothing Rust kernel — enabling zero-code-change migration and zero-copy cross-protocol routing.',
    sections: [
      {
        heading: 'Single-Port Auto-Sniffing & Standard Ports',
        table: {
          headers: ['Protocol', 'Port', 'Drop-In Clients', 'Cross-Protocol Bridge'],
          rows: [
            ['AMQP 0-9-1', ':5672 / :5671 TLS', 'Spring AMQP, Pika, Celery, amqp091-go, lapin', 'Native Exchange → Queue'],
            ['AMQP 1.0 / JMS', ':5672 / :5671 TLS', 'Apache Qpid JMS 2.x/3.x, Spring JMS, fe2o3-amqp', 'Anycast Queue & Multicast Topic'],
            ['MQTT 3.1.1 / 5.0', ':1883 / :5672 / GET /mqtt', 'Paho, MQTT.js, Rumqttc, Embedded RTOS', 'Zero-copy amq.topic → Queue'],
            ['IBM MQ FAP & REST', ':1414 / :9443', 'Legacy C/COBOL/Java MQI & MQ REST v1–v3', 'Preserves MQMD, RFH2, CCSID'],
            ['Kafka Wire', ':9092', 'kafka-clients, librdkafka, Flink, Franz-go', 'Maps to KAFKA.<topic> queue'],
            ['OpenWire & STOMP', ':61616 / :5672 / GET /ws', 'ActiveMQ 5.x JARs, Browser STOMP WebSocket', 'Direct unified Queue binding'],
          ],
        },
      },
      {
        heading: 'Connecting RabbitMQ Clients (AMQP 0-9-1)',
        paragraphs: [
          'Simply point your existing Spring AMQP, Pika, or amqp091-go connection URI to AetherMQ port 5672. Publisher Confirms, Basic.Qos, Exchanges (Direct/Fanout/Topic/Headers), DLX, TTL, and 0–9 Priorities work out of the box.',
        ],
        code: {
          label: 'Python (Pika) · Zero-Change RabbitMQ Client',
          body: `import pika

conn = pika.BlockingConnection(pika.URLParameters("amqp://admin:ChangeMe!2026@127.0.0.1:5672/"))
ch = conn.channel()
ch.confirm_delivery()
ch.queue_declare(queue="PAY.SETTLEMENT", durable=True)
ch.basic_publish(exchange="", routing_key="PAY.SETTLEMENT", body=b'{"tx":"TX-9001"}')
conn.close()`,
        },
      },
      {
        heading: 'Connecting MQTT 5.0 & WebSocket IoT Devices',
        paragraphs: [
          'AetherMQ includes a #![forbid(unsafe_code)] native MQTT 3.1 / 3.1.1 / 5.0 engine with O(depth) Segment Topic Trie, $share/{group}/{filter} load balancing, atomic 0x8E session takeover, LWT, Retained Store, and RFC 6455 binary WebSocket at GET /mqtt.',
        ],
        code: {
          label: 'JavaScript (MQTT.js) · Browser WebSocket or TCP',
          body: `import mqtt from 'mqtt';

const client = mqtt.connect('ws://127.0.0.1:9443/mqtt', {
  protocolVersion: 5,
  clientId: 'sensor-gateway-01',
  clean: false,
  properties: { sessionExpiryInterval: 3600 },
});
client.on('connect', () => {
  client.subscribe('$share/ingestors/iot/telemetry/#', { qos: 1 });
  client.publish('iot/telemetry/temp', JSON.stringify({ c: 24.8 }), { qos: 1, retain: true });
});`,
        },
      },
    ],
  },
  aetherwire: {
    slug: 'aetherwire',
    title: 'AetherWire v1 Binary Protocol Spec',
    description: 'Exact 16-byte Little-Endian wire layout, all 9 OpCodes, and runnable Rust/Python/Go clients.',
    lead: 'AetherWire v1 is AetherMQ’s ultra-lean native binary protocol engineered for 15M+ msg/s throughput with <50 ns per-message frame parsing over TCP, TLS 1.3, or Unix Domain Sockets.',
    sections: [
      {
        heading: '16-Byte Fixed Little-Endian Frame Header',
        paragraphs: [
          'Every frame starts with the 4-byte ASCII magic "AETH" (automatically sniffed on :5672, --tls-bind, and --uds). Maximum BodyLen is 64 MiB. Batch frames tightly pack items as [len: u32 LE][payload].',
        ],
        code: {
          label: 'Wire Layout (Little-Endian)',
          body: `[Magic "AETH" (4B)] [Op (1B)] [Flags (1B)] [QueueLen (u16 LE)] [Count/Seq (u32 LE)] [BodyLen (u32 LE)]
[QueueName (QueueLen B, UTF-8)] [Body (BodyLen B)]

Packed Batch Body (OP_PUB_BATCH 0x02 / OP_DELIVER_BATCH 0x82):
[len_1: u32 LE][payload_1] [len_2: u32 LE][payload_2] ...`,
        },
      },
      {
        heading: 'All 9 OpCodes',
        table: {
          headers: ['OpCode', 'Constant', 'QueueName', 'Count', 'Body'],
          rows: [
            ['0x01', 'OP_PUB_SINGLE', 'Target queue', 'seq_id', 'Single raw payload'],
            ['0x02', 'OP_PUB_BATCH', 'Target queue', 'batch_id / count', 'Packed [len: u32 LE][payload]...'],
            ['0x03', 'OP_SUB', 'Queue to consume', 'Initial credit (>=1024)', 'Empty'],
            ['0x04', 'OP_ACK_RANGE', 'Empty', 'Additive credit count', 'Empty'],
            ['0x05', 'OP_AUTH', 'RBAC username', '0', 'UTF-8 password'],
            ['0x81', 'OP_PUB_ACK', 'Empty', 'seq_or_batch_id', '[acked_count: u32 LE] (4B)'],
            ['0x82', 'OP_DELIVER_BATCH', 'Empty', 'msg_count', 'Packed [len: u32 LE][payload]...'],
            ['0x85', 'OP_AUTH_OK', 'Empty', '0', 'Empty'],
            ['0x8F', 'OP_ERROR', 'Empty', 'HTTP-like code (401/403/422/507)', 'UTF-8 error message'],
          ],
        },
      },
      {
        heading: 'Zero-Dependency Python 3 Client Example',
        code: {
          label: 'Python 3 · PubBatch + Sub + DeliverBatch + AckRange',
          body: `import socket, struct

def pack(op, q, count, body=b""):
    qb = q.encode()
    return struct.pack("<4sBBHII", b"AETH", op, 0, len(qb), count, len(body)) + qb + body

def recv_n(s, n):
    b = bytearray()
    while len(b) < n:
        c = s.recv(n - len(b))
        if not c: raise EOFError()
        b.extend(c)
    return bytes(b)

def read_frame(s):
    m, op, _, ql, cnt, bl = struct.unpack("<4sBBHII", recv_n(s, 16))
    assert m == b"AETH"
    return op, recv_n(s, ql).decode(), cnt, recv_n(s, bl)

with socket.create_connection(("127.0.0.1", 5672)) as s:
    msgs = [b"tick-1", b"tick-2"]
    body = b"".join(struct.pack("<I", len(x)) + x for x in msgs)
    s.sendall(pack(0x02, "DEMO.WIRE", len(msgs), body))
    print("PUB_ACK:", read_frame(s))
    s.sendall(pack(0x03, "DEMO.WIRE", 1024))
    op, _, cnt, d = read_frame(s)
    print("DELIVER:", op, cnt, len(d))
    s.sendall(pack(0x04, "", cnt))`,
        },
      },
    ],
  },
  durability: {
    slug: 'durability',
    title: 'Durability Tiers & Capacity Sizing',
    description: 'Configure transient, async WAL, sync RPO=0 WAL, and Multi-Raft quorum modes with production aether.json templates.',
    lead: 'AetherMQ decouples logical queue durability from physical WAL pools, allowing ultra-fast transient streams and RPO=0 banking ledgers to coexist safely on one cluster.',
    sections: [
      {
        heading: 'Durability Tier Matrix',
        table: {
          headers: ['Tier / Mode', 'Mechanism', 'Crash RPO', 'Typical P50', 'Recommended Use Case'],
          rows: [
            ['transient', 'Pure shard RAM, zero disk I/O', 'Volatile', '< 0.10 ms', 'Market ticks, heartbeats, cache invalidation'],
            ['durable_async', 'Sequential WAL + PageCache + Cold Spill', 'Process crash ≈ 0', '0.10–0.30 ms', 'Microservices, IoT telemetry, audit pipelines'],
            ['durable_sync', 'Group Commit fdatasync / io_uring O_DIRECT', 'Strict RPO = 0', '0.30–2.0 ms', 'Payments, settlement, financial ledgers'],
            ['Multi-Raft quorum-ram', '3-node cross-AZ memory quorum', 'Cross-node RPO = 0', '0.20–0.60 ms', 'High-throughput mission-critical HA'],
            ['Multi-Raft quorum-disk', '3-node cross-AZ fsync/FUA quorum', 'DC power-loss RPO = 0', '1.0–4.0 ms', 'Core banking & regulatory systems'],
          ],
        },
      },
      {
        heading: 'Production Multi-Tier aether.json Template',
        paragraphs: [
          'Isolate slow/DLQ queues onto a separate storage_profile so their unacked messages never pin high-throughput WAL segments on disk, and enforce min_durability on financial prefixes to block accidental transient publishes.',
        ],
        code: {
          label: '/etc/aethermq/aether.json',
          body: `{
  "shards": 4,
  "memory_mb": 2048,
  "data_dir": "/var/lib/aethermq",
  "default_durability": "durable_async",
  "storage_profiles": [
    { "name": "wal-async", "data_dir": "/var/lib/aethermq/async", "sync_mode": "async", "wal_io": "posix", "direct_io": "off", "segment_size_mb": 64, "hot_cache_mb": 64 },
    { "name": "wal-nvme-sync", "data_dir": "/mnt/nvme/aethermq/sync", "sync_mode": "sync", "wal_io": "auto", "direct_io": "auto", "segment_size_mb": 64, "hot_cache_mb": 32 },
    { "name": "wal-dlq", "data_dir": "/var/lib/aethermq/dlq", "sync_mode": "async", "wal_io": "posix", "direct_io": "off", "segment_size_mb": 64, "hot_cache_mb": 16 }
  ],
  "policies": [
    { "scope": "vhost", "pattern": "*", "durability": "durable_async", "storage_profile": "wal-async" },
    { "scope": "group", "pattern": "PAY.*", "durability": "durable_sync", "min_durability": "durable_sync", "storage_profile": "wal-nvme-sync" },
    { "scope": "group", "pattern": "SYSTEM.DEAD.*", "durability": "durable_async", "storage_profile": "wal-dlq" }
  ]
}`,
        },
      },
      {
        heading: 'Capacity Sizing Formulas',
        bullets: [
          'CPU Shards (--shards): Match physical vCPUs (leave 1–2 cores for OS/NIC interrupts on 16+ core hosts).',
          'Memory Budget (--memory-mb): Set to 70–80% of container memory limit. Keep shards × hot_cache_mb ≤ 40% of memory_mb.',
          'Disk Capacity: Peak MB/s × Max Consumer Outage Seconds × 1.5 + active segment headroom.',
          'Disk Watermark (--min-free-disk-mb): Reserve 5–10% of volume (min 1024–4096 MiB) so HTTP 507 protection triggers safely before disk exhaustion.',
        ],
      },
    ],
  },
  operations: {
    slug: 'operations',
    title: 'Web Console, SSH TUI & Ops SOPs',
    description: 'Day-2 operational handbook for the 10-module Web Console, MQTT Lens, SSH top TUI, ctl CLI, and incident SOPs.',
    lead: 'Operate AetherMQ clusters from either the embedded bilingual Web Console (:9443/console) or zero-dependency SSH TUI (aether-broker top) with zero data-plane latency impact.',
    sections: [
      {
        heading: 'Key Telemetry Thresholds & Alerting Rules',
        table: {
          headers: ['Metric', 'Normal Range', 'Alert Threshold', 'Operator Action'],
          rows: [
            ['WAL CRC Errors', 'Always 0', '> 0 (P0 Critical)', 'Transfer Raft leader off node; inspect NVMe SMART & rebuild replica'],
            ['Disk Free MiB', '> 20% volume', 'Near --min-free-disk-mb', 'Drain backlog or run ctl purge <queue> (triggers immediate WAL GC)'],
            ['In-Flight Messages', '≤ consumers × prefetch', 'Stuck with 0 active consumers', 'Inspect Connections tab; Kick stalled consumers to trigger requeue'],
            ['WAL Pinning LSN', 'Advancing smoothly', 'Frozen for > 5 min', 'Check Transactions tab for In-Doubt XA tx and run heuristic resolve'],
            ['MQTT Takeovers (0x8E)', 'Near 0', 'Spiking continuously', 'Identify duplicate ClientIDs fighting across devices in MQTT Lens'],
          ],
        },
      },
      {
        heading: 'SSH TUI Shortcuts (aether-broker top)',
        bullets: [
          '[1–6] or [Tab]: Switch between Overview, Queues, Cluster, Plugins/Tx, Policies, and Audit tabs.',
          '[j / k]: Select target queue in the Queues tab.',
          '[p]: Purge selected queue and immediately trigger WAL segment reclamation.',
          '[t] / [a]: Zero-downtime hot reload of TLS/mTLS certificates or RBAC auth users.',
          '--once: Render a single ANSI snapshot frame for cron logs or automated diagnostics.',
        ],
      },
    ],
  },
  'security-plugins': {
    slug: 'security-plugins',
    title: 'RBAC, Audit Rollback & Dynamic Plugins',
    description: 'Configure 5-role RBAC, TLS 1.3/mTLS hot reload, PostgreSQL config version rollback, and C-ABI Native plugins.',
    lead: 'AetherMQ brings bank-grade security governance and nanosecond C-ABI extensibility together without sacrificing hot-path throughput.',
    sections: [
      {
        heading: '5 Built-In Standard RBAC Roles (15 Permissions)',
        table: {
          headers: ['Role', 'Target Persona', 'Write / Mutate Allowed?'],
          rows: [
            ['super_admin', 'Platform Administrators', 'Full control (RBAC, rollback, plugins, XA resolve)'],
            ['operator', 'SRE & On-Call Ops', 'Queues, topology, Kick, policies, TLS reload, DLQ replay'],
            ['developer', 'Application Engineers', 'Metrics view, publish/consume, nondestructive Browse'],
            ['auditor', 'Compliance & Risk', 'Strictly Read-Only (+ full audit, op logs & version history)'],
            ['readonly', 'Dashboards & Viewers', 'Strictly Read-Only (metrics, queues, connections, topology)'],
          ],
        },
      },
      {
        heading: 'PostgreSQL Audit History & 1-Click Config Rollback',
        paragraphs: [
          'Connect AetherMQ to PostgreSQL via --pg-url to persist tamper-evident Security Audits, Operation Logs, Periodic Metric Snapshots, and immutable Config Versions. Any policy, topology, plugin, or RBAC change can be rolled back atomically in one click from the Console.',
        ],
      },
      {
        heading: 'Zero-Overhead 3-Tier Dynamic Plugins',
        bullets: [
          'Tier 1 Native C-ABI (.so / .dylib): Reuses thread-local scratch buffers and generation-cached lock-free chains — sustains 1.58M+ msg/s even on full-scan workloads.',
          'Tier 2 Builtin: Out-of-the-box PII masking, regex filtering, and header enrichment.',
          'Tier 3 Webhook: Async/sync HTTP callbacks with built-in circuit breakers (Closed / Open Tripped).',
          'queue_patterns Allowlist: Scope plugins to specific prefixes (e.g., ["ORDER.*", "iot/*"]) so non-matching queues bypass plugins at zero cost.',
        ],
      },
    ],
  },
  'ai-mcp': {
    slug: 'ai-mcp',
    title: 'AI Agent MCP & Filtered SSE Streaming',
    description: 'Integrate Claude, Cursor, and enterprise AIOps platforms via 15 built-in MCP JSON-RPC 2.0 tools and SQL-filtered Agent SSE.',
    lead: 'AetherMQ is natively AI-ready: expose live broker diagnostics to LLMs over standard Model Context Protocol (MCP) and feed real-time filtered events to AI Agents over SSE.',
    sections: [
      {
        heading: 'Built-In MCP JSON-RPC 2.0 Server (15 Tools)',
        paragraphs: [
          'Run aether-broker mcp to expose 15 typed operational tools (cluster health, queue depth inspection, non-destructive Browse, DLQ analysis, Raft status, plugin breaker status, audit query, and controlled remediation) to Claude Desktop, Cursor, or internal AIOps orchestrators.',
        ],
        code: {
          label: 'MCP Client Configuration (stdio)',
          body: `{
  "mcpServers": {
    "aethermq": {
      "command": "aether-broker",
      "args": ["mcp", "--url", "http://127.0.0.1:9443", "--user", "auditor", "--pass", "***"]
    }
  }
}`,
        },
      },
      {
        heading: 'SQL-92 Filtered Agent SSE Streams',
        paragraphs: [
          'AI Agents can subscribe directly to queues over Server-Sent Events with server-side SQL-92 Selector filtering and bounded max_events / timeout_ms graceful stream termination (closes within 1 ms upon completion).',
        ],
        code: {
          label: 'Shell · Filtered Agent SSE Subscription',
          body: `curl -N -u developer:secret \\
  "http://127.0.0.1:9443/api/v1/queues/ALERTS.RISK/stream?selector=priority%20%3E%3D%208&max_events=5&timeout_ms=10000"`,
        },
      },
    ],
  },
};

export const DOCS_ZH: Record<string, DocContent> = {
  'getting-started': {
    slug: 'getting-started',
    title: '快速开始（60 秒上手）',
    description: '60 秒启动单二进制 AetherMQ 节点，体验全 9 协议自动嗅探、内嵌 Web 管控台与 SSH TUI。',
    lead: 'AetherMQ 以单一原生二进制交付，零 JVM 与 Erlang 依赖。三步即可启动生产级全协议消息引擎与商业管控台。',
    sections: [
      {
        heading: '1. 启动全协议节点',
        paragraphs: [
          '主监听端口（:5672）自动嗅探 AMQP 1.0、AMQP 0-9-1、AetherWire、STOMP、OpenWire 与 MQTT；也可按需开启标准专用端口 :1883 (MQTT)、:9092 (Kafka)、:1414 (IBM MQ FAP) 与 :9443 (REST 与 Web 管控台)。',
        ],
        code: {
          label: 'Shell · 启动 AetherMQ 节点',
          body: `aether-broker serve \\
  --shards 4 \\
  --memory-mb 1024 \\
  --data-dir ./aether-data \\
  --sync-mode async \\
  --bind 0.0.0.0:5672 \\
  --mqtt-bind 0.0.0.0:1883 \\
  --kafka-bind 0.0.0.0:9092 \\
  --rest-bind 0.0.0.0:9443 \\
  --auth-user admin \\
  --auth-pass 'ChangeMe!2026'`,
        },
      },
      {
        heading: '2. 完成首次发布、无损窥探与消费',
        paragraphs: [
          '任一协议创建的队列均可被其他 8 大协议实时零拷贝互通读写。',
        ],
        code: {
          label: 'Shell · 原生 REST v1 快速验证',
          body: `# 发布优先级为 7 的订单消息
curl -u admin:ChangeMe!2026 -X POST "http://127.0.0.1:9443/api/v1/queues/ORDER.IN/messages" \\
  -H "Content-Type: application/json" \\
  -H "X-Aether-Priority: 7" \\
  -d '{"orderId":"ORD-1001","amount":299.50}'

# 无损 Browse 窥探（不消费）
curl -u admin:ChangeMe!2026 "http://127.0.0.1:9443/api/v1/queues/ORDER.IN/messages?limit=5"

# 消费并确认
curl -u admin:ChangeMe!2026 -X DELETE "http://127.0.0.1:9443/api/v1/queues/ORDER.IN/messages"`,
        },
      },
      {
        heading: '3. 打开内嵌双语管控台与 SSH TUI',
        bullets: [
          '10 模块中英双语 Web 管控台：http://127.0.0.1:9443/console',
          'Prometheus 指标端点：http://127.0.0.1:9443/metrics',
          '零依赖 SSH 实时终端：aether-broker top --url http://127.0.0.1:9443 -u admin -p ChangeMe!2026',
          '离线配置语法校验：aether-broker ctl validate-config aether.json',
        ],
        callout: '提示：Linux / macOS 同机微服务可传入 --uds /tmp/aether.sock，绕过 TCP 协议栈在 4 核上跑出 1,508 万 msg/s 极限吞吐。',
      },
    ],
  },
  protocols: {
    slug: 'protocols',
    title: '全 9 协议与零改造替换指南',
    description: '存量 RabbitMQ、Qpid JMS、IBM MQ、ActiveMQ、MQTT 5 与 Kafka 客户端零改造直连 AetherMQ。',
    lead: '所有协议共享同一 Shared-Nothing Rust 内核，无需任何外部桥接进程即可实现跨协议零拷贝互通。',
    sections: [
      {
        heading: '全协议端口与互通映射表',
        table: {
          headers: ['协议', '默认端口', '兼容生态客户端', '跨协议互通规则'],
          rows: [
            ['AMQP 0-9-1', ':5672 / :5671 TLS', 'Spring AMQP、Pika、Celery、amqp091-go、lapin', '原生 Exchange → Queue'],
            ['AMQP 1.0 / JMS', ':5672 / :5671 TLS', 'Apache Qpid JMS 2.x/3.x、Spring JMS、fe2o3-amqp', 'Anycast 队列与 Multicast 主题'],
            ['MQTT 3.1.1 / 5.0', ':1883 / :5672 / GET /mqtt', 'Paho、MQTT.js、Rumqttc、嵌入式 RTOS', '零拷贝 amq.topic → 企业队列'],
            ['IBM MQ FAP & REST', ':1414 / :9443', '存量 C/COBOL/Java MQI 与 REST v1–v3', '保真 MQMD / RFH2 / CCSID'],
            ['Kafka Wire', ':9092', 'kafka-clients、librdkafka、Flink、Franz-go', '映射至 KAFKA.<topic> 统一队列'],
            ['OpenWire & STOMP', ':61616 / :5672 / GET /ws', 'ActiveMQ 5.x 老应用、浏览器 STOMP WS', '直连统一队列命名空间'],
          ],
        },
      },
      {
        heading: '零改造接入 RabbitMQ (AMQP 0-9-1)',
        code: {
          label: 'Python (Pika) · 原样直连 AetherMQ :5672',
          body: `import pika

conn = pika.BlockingConnection(pika.URLParameters("amqp://admin:ChangeMe!2026@127.0.0.1:5672/"))
ch = conn.channel()
ch.confirm_delivery()
ch.queue_declare(queue="PAY.SETTLEMENT", durable=True)
ch.basic_publish(exchange="", routing_key="PAY.SETTLEMENT", body=b'{"tx":"TX-9001"}')
conn.close()`,
        },
      },
      {
        heading: '接入 MQTT 5.0 与 WebSocket 物联网设备',
        paragraphs: [
          '内置纯 Rust #![forbid(unsafe_code)] MQTT 引擎，提供 O(depth) 分段前缀树、$share 共享消费组、0x8E 原子会话接管、LWT 遗嘱消息、Retained 保留消息与 GET /mqtt 二进制 WebSocket。',
        ],
        code: {
          label: 'JavaScript (MQTT.js) · 浏览器 / 终端直连',
          body: `import mqtt from 'mqtt';

const client = mqtt.connect('ws://127.0.0.1:9443/mqtt', {
  protocolVersion: 5,
  clientId: 'sensor-gateway-01',
  clean: false,
  properties: { sessionExpiryInterval: 3600 },
});
client.on('connect', () => {
  client.subscribe('$share/ingestors/iot/telemetry/#', { qos: 1 });
  client.publish('iot/telemetry/temp', JSON.stringify({ c: 24.8 }), { qos: 1, retain: true });
});`,
        },
      },
    ],
  },
  aetherwire: {
    slug: 'aetherwire',
    title: 'AetherWire v1 二进制协议规范',
    description: '精确 16 字节小端固定帧头、全 9 个 OpCode 及零依赖多语言客户端示例。',
    lead: 'AetherWire v1 是 AetherMQ 原生超轻二进制协议，4 核 UDS 实测高达 1,508 万 msg/s，TCP 实测 1,287 万 msg/s，单条解析开销低于 50 ns。',
    sections: [
      {
        heading: '16 字节固定小端帧头',
        paragraphs: [
          '每帧以 4 字节 ASCII 魔数 "AETH" 开头，在 :5672、--tls-bind 与 --uds 上自动嗅探。单帧 BodyLen 上限为 64 MiB。',
        ],
        code: {
          label: '二进制帧布局 (Little-Endian)',
          body: `[Magic "AETH" (4B)] [Op (1B)] [Flags (1B)] [QueueLen (u16 LE)] [Count/Seq (u32 LE)] [BodyLen (u32 LE)]
[QueueName (QueueLen B, UTF-8)] [Body (BodyLen B)]

向量化批量载荷 (OP_PUB_BATCH 0x02 / OP_DELIVER_BATCH 0x82):
[len_1: u32 LE][payload_1] [len_2: u32 LE][payload_2] ...`,
        },
      },
      {
        heading: '全部 9 个 OpCode 操作码',
        table: {
          headers: ['OpCode', '常量名', 'QueueName', 'Count', 'Body'],
          rows: [
            ['0x01', 'OP_PUB_SINGLE', '目标队列', 'seq_id', '单条原始载荷'],
            ['0x02', 'OP_PUB_BATCH', '目标队列', 'batch_id / count', '紧打包 [len: u32 LE][payload]...'],
            ['0x03', 'OP_SUB', '订阅队列', '初始 Credit (>=1024)', '空'],
            ['0x04', 'OP_ACK_RANGE', '空', '增量确认并补充的 Credit', '空'],
            ['0x05', 'OP_AUTH', 'RBAC 用户名', '0', 'UTF-8 密码'],
            ['0x81', 'OP_PUB_ACK', '空', 'seq_or_batch_id', '[acked_count: u32 LE] (4B)'],
            ['0x82', 'OP_DELIVER_BATCH', '空', '本批消息条数', '紧打包 [len: u32 LE][payload]...'],
            ['0x85', 'OP_AUTH_OK', '空', '0', '空'],
            ['0x8F', 'OP_ERROR', '空', '类 HTTP 错误码 (401/403/422/507)', 'UTF-8 错误详情'],
          ],
        },
      },
      {
        heading: '零依赖 Python 3 极简客户端',
        code: {
          label: 'Python 3 · 完整批量发布与消费闭环',
          body: `import socket, struct

def pack(op, q, count, body=b""):
    qb = q.encode()
    return struct.pack("<4sBBHII", b"AETH", op, 0, len(qb), count, len(body)) + qb + body

def recv_n(s, n):
    b = bytearray()
    while len(b) < n:
        c = s.recv(n - len(b))
        if not c: raise EOFError()
        b.extend(c)
    return bytes(b)

def read_frame(s):
    m, op, _, ql, cnt, bl = struct.unpack("<4sBBHII", recv_n(s, 16))
    assert m == b"AETH"
    return op, recv_n(s, ql).decode(), cnt, recv_n(s, bl)

with socket.create_connection(("127.0.0.1", 5672)) as s:
    msgs = [b"order-1", b"order-2"]
    body = b"".join(struct.pack("<I", len(x)) + x for x in msgs)
    s.sendall(pack(0x02, "DEMO.WIRE", len(msgs), body))
    print("PUB_ACK:", read_frame(s))
    s.sendall(pack(0x03, "DEMO.WIRE", 1024))
    op, _, cnt, d = read_frame(s)
    print("DELIVER:", op, cnt, len(d))
    s.sendall(pack(0x04, "", cnt))`,
        },
      },
    ],
  },
  durability: {
    slug: 'durability',
    title: '持久性分级配置与容量规划',
    description: '三级持久性、Multi-Raft 集群模式、生产 aether.json 模板与 CPU/内存/磁盘规划公式。',
    lead: '通过物理 storage_profiles 池与逻辑四层策略继承，在同一套 AetherMQ 集群内同时承载纯内存极速推送与银行级 RPO=0 强一致账务。',
    sections: [
      {
        heading: '持久性分级与 Multi-Raft 模式对比',
        table: {
          headers: ['级别 / 模式', '落盘 / 复制机制', '崩溃 RPO', '典型 P50', '推荐场景'],
          rows: [
            ['transient', '纯 Shard 内存，零磁盘 I/O', '重启不保留', '< 0.10 ms', '行情广播、心跳、缓存通知'],
            ['durable_async', '顺序 WAL + PageCache + 冷卸载', '进程崩溃≈0', '0.10–0.30 ms', '微服务解耦、高吞吐 IoT 入库'],
            ['durable_sync', 'Group Commit fdatasync / io_uring O_DIRECT', '严格 RPO = 0', '0.30–2.0 ms', '支付、清结算、核心交易'],
            ['Multi-Raft quorum-ram', '3 节点跨 AZ 内存多数派', '跨节点 RPO = 0', '0.20–0.60 ms', '互联网金融高并发高可用'],
            ['Multi-Raft quorum-disk', '3 节点跨 AZ 落盘多数派', '全机房断电 RPO = 0', '1.0–4.0 ms', '银行核心总账与监管级业务'],
          ],
        },
      },
      {
        heading: '生产混合型 aether.json 开箱模板',
        paragraphs: [
          '务必为高吞吐快队列与慢/死信队列分配独立物理 storage_profile，防止慢消息钉住高吞吐 WAL 段；对金融前缀设置 min_durability 防止业务代码误发瞬态消息。',
        ],
        code: {
          label: '/etc/aethermq/aether.json',
          body: `{
  "shards": 4,
  "memory_mb": 2048,
  "data_dir": "/var/lib/aethermq",
  "default_durability": "durable_async",
  "storage_profiles": [
    { "name": "wal-async", "data_dir": "/var/lib/aethermq/async", "sync_mode": "async", "wal_io": "posix", "direct_io": "off", "segment_size_mb": 64, "hot_cache_mb": 64 },
    { "name": "wal-nvme-sync", "data_dir": "/mnt/nvme/aethermq/sync", "sync_mode": "sync", "wal_io": "auto", "direct_io": "auto", "segment_size_mb": 64, "hot_cache_mb": 32 },
    { "name": "wal-dlq", "data_dir": "/var/lib/aethermq/dlq", "sync_mode": "async", "wal_io": "posix", "direct_io": "off", "segment_size_mb": 64, "hot_cache_mb": 16 }
  ],
  "policies": [
    { "scope": "vhost", "pattern": "*", "durability": "durable_async", "storage_profile": "wal-async" },
    { "scope": "group", "pattern": "PAY.*", "durability": "durable_sync", "min_durability": "durable_sync", "storage_profile": "wal-nvme-sync" },
    { "scope": "group", "pattern": "SYSTEM.DEAD.*", "durability": "durable_async", "storage_profile": "wal-dlq" }
  ]
}`,
        },
      },
      {
        heading: '容量规划核心公式',
        bullets: [
          'CPU Shard 数（--shards）：与物理核数匹配（16 核以上建议为 OS/网卡中断预留 1–2 核）。',
          '内存预算（--memory-mb）：设为容器内存上限的 70%–80%，且保证 shards × hot_cache_mb ≤ 40% memory_mb。',
          'WAL 磁盘空间：峰值写入 MB/s × 最大下游故障时长 (s) × 1.5 + 活跃段预留。',
          '磁盘水位保护（--min-free-disk-mb）：建议设为磁盘容量的 5%–10%（至少 1024–4096 MiB），触发 HTTP 507 保护后可通过 ctl purge 立即释放段文件。',
        ],
      },
    ],
  },
  operations: {
    slug: 'operations',
    title: 'Web 管控台、SSH TUI 与排障手册',
    description: '10 模块商业管控台、MQTT 透镜、SSH top 快捷键及生产高频故障排障 SOP。',
    lead: '通过内嵌中英双语 Web 管控台（:9443/console）或零依赖 SSH TUI（aether-broker top），实现零数据面损耗的日常巡检与应急排障。',
    sections: [
      {
        heading: '核心指标告警阈值与排障动作',
        table: {
          headers: ['核心指标', '正常范围', '告警阈值', '标准排障动作'],
          rows: [
            ['WAL CRC Err', '恒为 0', '> 0（P0 立即处置）', '立即通过 transfer-leader 切走主节点，排查 NVMe SMART 并重建副本'],
            ['Disk Free MiB', '> 20% 分区', '接近 --min-free-disk-mb', '加快消费排空或执行 ctl purge <queue>（毫秒级回收零活 WAL 段）'],
            ['In-Flight', '≤ 消费者数 × Prefetch', '无连接但持续残留或卡死', '进入 Connections 页定位卡死消费端并 Kick 触发重新入队'],
            ['WAL Pinning LSN', '持续前移', '停滞超 5 分钟', '进入 Transactions 检查 In-Doubt XA 事务并执行人工裁决'],
            ['MQTT Takeovers (0x8E)', '趋近 0', '持续飙升', '在 MQTT 透镜排查同 ClientID 重复烧录导致的设备互踢'],
          ],
        },
      },
      {
        heading: 'SSH TUI 快捷键速查（aether-broker top）',
        bullets: [
          '[1–6] 或 [Tab]：在 Overview / Queues / Cluster / Plugins+Tx / Policies / Audit 6 大视图间切换。',
          '[j / k]：在队列列表中上下选择目标队列。',
          '[p]：一键 Purge 清空选中队列并立即触发 WAL 段物理回收。',
          '[t] / [a]：零停机热重载 TLS/mTLS 证书或 RBAC 用户配置。',
          '--once：输出单帧巡检快照并退出，适合 crontab 自动巡检。',
        ],
      },
    ],
  },
  'security-plugins': {
    slug: 'security-plugins',
    title: 'RBAC 安全、审计回滚与动态插件',
    description: '5 角色 15 权限标准 RBAC、TLS 1.3/mTLS 热重载、PostgreSQL 配置版本回滚与三层动态插件。',
    lead: '将金融级零信任安全治理与纳秒级 C-ABI 扩展性原生融合，确保合规审计与极限性能兼得。',
    sections: [
      {
        heading: '标准 5 角色与只读隔离矩阵',
        table: {
          headers: ['预置角色', '适用岗位', '写 / 变更权限'],
          rows: [
            ['super_admin', '平台超级管理员', '全部 15 项权限（含 RBAC 管理、版本回滚、插件加载、XA 裁决）'],
            ['operator', '一线 SRE / 运维', '队列/拓扑/踢断连接/策略/TLS 重载/DLQ 重放'],
            ['developer', '业务研发', '只读观测 + 数据面收发与无损 Browse'],
            ['auditor', '合规审计员', '严格只读（可检视全部审计日志、操作流水与配置版本历史）'],
            ['readonly', '值班大屏 / 访客', '严格只读（禁止任何变更与发消息）'],
          ],
        },
      },
      {
        heading: 'PostgreSQL 历史审计与配置版本一键回滚',
        paragraphs: [
          '通过 --pg-url 连接 PostgreSQL，自动持久化安全审计日志、操作流水、指标历史与完整配置版本快照。任何误改策略、拓扑、插件或 RBAC 操作均可在管控台随时一键回滚至任意历史版本。',
        ],
      },
      {
        heading: '三层零开销动态插件',
        bullets: [
          'Tier 1 Native C-ABI (.so / .dylib)：采用线程本地缓冲复用与无锁版本号快照链，全量扫描仍保持 158 万+ msg/s。',
          'Tier 2 Builtin：内置手机号/身份证 PII 脱敏与路由过滤规则。',
          'Tier 3 Webhook：外部 HTTP 回调与自动熔断器保护（支持一键 Reset Breaker）。',
          'queue_patterns 白名单：精准限定生效队列前缀（如 ["ORDER.*", "iot/*"]），其余队列零开销直通。',
        ],
      },
    ],
  },
  'ai-mcp': {
    slug: 'ai-mcp',
    title: 'AI Agent MCP 与 SSE 实时流',
    description: '内置 15 个标准 MCP JSON-RPC 2.0 运维工具与支持 SQL-92 过滤的 Agent SSE 事件流。',
    lead: '原生面向 AI 时代设计：开箱对接 Claude、Cursor 与企业 AIOps 平台，让智能体安全观测集群并事件驱动消费业务流。',
    sections: [
      {
        heading: '内置 15 工具 MCP JSON-RPC 2.0 服务端',
        paragraphs: [
          '直接运行 aether-broker mcp 即可暴露 15 个标准化运维与诊断工具（集群健康检查、队列积压分析、无损消息窥探、死信分析、Multi-Raft 状态、插件熔断检查、审计溯源等），全面遵循 RBAC 最小权限边界（推荐为只读巡检 Agent 分配 auditor 账号）。',
        ],
        code: {
          label: 'MCP 客户端接入配置 (stdio)',
          body: `{
  "mcpServers": {
    "aethermq": {
      "command": "aether-broker",
      "args": ["mcp", "--url", "http://127.0.0.1:9443", "--user", "auditor", "--pass", "***"]
    }
  }
}`,
        },
      },
      {
        heading: 'SQL-92 过滤实时 Agent SSE 事件流',
        paragraphs: [
          '支持服务端 SQL-92 Selector 精准筛选事件并通过 SSE 实时推送给 AI Agent；当命中 max_events 或 timeout_ms 后服务端 1ms 内主动优雅关闭连接，彻底杜绝连接挂死。',
        ],
        code: {
          label: 'Shell · 订阅过滤后的实时事件流',
          body: `curl -N -u developer:secret \\
  "http://127.0.0.1:9443/api/v1/queues/ALERTS.RISK/stream?selector=priority%20%3E%3D%208&max_events=5&timeout_ms=10000"`,
        },
      },
    ],
  },
};
