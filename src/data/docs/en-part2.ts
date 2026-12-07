import type { DocContent } from './types';

export const DOCS_EN_PART2: Record<string, DocContent> = {
  protocols: {
    slug: 'protocols',
    category: 'protocols',
    title: '10-Protocol Matrix & Cross-Protocol Bridge',
    description:
      'Complete reference for all 10 native wire protocols in AetherMQ, single-port auto-sniffing, Dual-Pool StreamLog, and zero-copy cross-protocol message bridging.',
    lead:
      'Consolidate RabbitMQ, EMQX, ActiveMQ, Kafka, RocketMQ, and legacy IBM MQ gateways into one binary. Every protocol decodes straight into the unified Dual-Pool engine with zero external bridge hops.',
    sections: [
      {
        heading: 'Port & Protocol Auto-Sniff Matrix',
        table: {
          headers: ['Protocol', 'Default Port', 'Auto-Sniff on :5672?', 'Primary Ecosystem'],
          rows: [
            ['AMQP 0-9-1', ':5672 / :5671 TLS', 'Yes (AMQP\\0\\0\\9\\1)', 'Spring AMQP, Pika, Celery, amqp091-go, lapin'],
            ['AMQP 1.0 + JMS 2.0 / Jakarta 3.0', ':5672 / :5671 TLS', 'Yes (AMQP\\0\\1\\0\\0)', 'Apache Qpid JMS, Spring JMS, fe2o3-amqp'],
            ['MQTT 3.1 / 3.1.1 / 5.0 + WS', ':1883 / :5672 / /mqtt', 'Yes (CONNECT 0x10)', 'Paho, MQTT.js, Rumqttc, Mosquitto, RTOS'],
            ['AetherWire v1 (Native Binary)', ':5672 / UDS / TLS', 'Yes (Magic 0x414D5131)', 'Ultra-low-latency Rust, Go, Python, C++'],
            ['Kafka Wire Protocol (Pool B)', ':9092 / :9093 TLS', 'Dedicated listener', 'kafka-clients 3.x, Spring Kafka, kafka-python, librdkafka, Flink'],
            ['Apache RocketMQ 4.x / 5.x (Pool B)', ':9876 / :9877 TLS', 'Single-port NameServer+Broker', 'rocketmq-client 5.1.4, SpringBoot Starter 2.3.1, rocketmq-client-go'],
            ['IBM MQ FAP & REST v1/v2/v3', ':1414 (FAP) / :9443', 'Dedicated listener', 'Legacy C/COBOL/Java MQI & IBM REST clients'],
            ['ActiveMQ OpenWire', ':61616 / :5672', 'Yes (OpenWire magic)', 'ActiveMQ Classic 5.x Java clients'],
            ['STOMP 1.2 (TCP + WebSocket)', ':5672 / GET /ws', 'Yes (CONNECT/STOMP)', 'Spring WebSocket STOMP, browsers, scripts'],
            ['REST v1 + SSE + AI MCP', ':9443 (HTTP/HTTPS)', 'HTTP listener', 'Serverless, curl, Claude/Cursor MCP Agents'],
          ],
        },
      },
      {
        heading: 'Unified Addressing & Cross-Protocol Zero-Copy Bridge',
        paragraphs: [
          'Messages published over any protocol land in the unified queue namespace. Metadata headers (`content-type`, `correlation-id`, `reply-to`, custom application properties) are preserved automatically across protocol boundaries:',
        ],
        bullets: [
          'MQTT Topic ↔ AMQP/REST Queue: MQTT topic `factory/line1/alerts` maps seamlessly to topic subscriptions and configurable queue bindings without copying payload bytes.',
          'Kafka ↔ Enterprise Queues: Kafka topic `payments` maps automatically to `KAFKA.payments`, allowing IBM MQ, JMS, AMQP, or REST consumers to read Kafka streams (and vice versa).',
          'Header Fidelity: IBM MQ `MQMD.CorrelId`, JMS `JMSCorrelationID`, AMQP `correlation_id`, and MQTT 5.0 `Correlation Data` interoperate seamlessly.',
        ],
        callout: {
          type: 'tip',
          title: 'Single Firewall Rule for Mixed Fleets',
          text: 'Expose just `:5671` (TLS 1.3 unified sniff port) and `:9443` (HTTPS REST/Console/WS) behind your load balancer to serve AMQP 0-9-1, AMQP 1.0, MQTT 5, STOMP, OpenWire, and AetherWire over one port.',
        },
      },
    ],
  },

  'amqp-rabbitmq-jms': {
    slug: 'amqp-rabbitmq-jms',
    category: 'protocols',
    title: 'AMQP 0-9-1 / 1.0, RabbitMQ & JMS',
    description:
      'Drop-in migration guide for RabbitMQ (Spring AMQP, Pika, Go) and Enterprise JMS 2.0 / Jakarta Messaging 3.0 (Apache Qpid JMS) clients.',
    lead:
      'Migrate off RabbitMQ or ActiveMQ Artemis by changing only the broker host/credentials. AetherMQ natively implements both AMQP 0-9-1 and AMQP 1.0 + JMS 2.0 semantics on port `:5672`.',
    sections: [
      {
        heading: 'RabbitMQ / AMQP 0-9-1 Compatibility',
        bullets: [
          'Full Exchange Suite: `direct`, `fanout`, `topic` (`*`/`#`), `headers`, and built-in `x-delayed-message` without installing third-party Erlang plugins.',
          'Reliability Primitives: Publisher Confirms (including pipelined batch confirms at 2.85M msg/s on 4 vCPU), `Basic.Qos` prefetch, `Basic.Ack`/`Nack`/`Reject`, Dead-Letter Exchanges (`x-dead-letter-exchange`), per-message/per-queue TTL, and Priority Queues (0–9).',
          'Multi-Tenancy: Full Virtual Host (`vhost`) isolation aligned with AetherMQ RBAC resource scopes.',
        ],
        code: {
          label: 'Java — Spring Boot AMQP (application.yml)',
          body: `spring:
  rabbitmq:
    host: aether.internal.corp
    port: 5672
    username: orders-svc
    password: "\${AETHER_API_TOKEN}"   # Supports password OR amq_tok_* API Token
    virtual-host: /prod
    publisher-confirm-type: correlated
    listener:
      simple:
        prefetch: 256
        acknowledge-mode: manual`,
        },
      },
      {
        heading: 'AMQP 1.0 & JMS 2.0 / Jakarta Messaging 3.0',
        paragraphs: [
          'Connect Apache Qpid JMS or Spring JMS directly to `amqp://host:5672`—no separate port required. AetherMQ supports OASIS AMQP 1.0 link credit flow control plus full enterprise JMS semantics:',
        ],
        bullets: [
          'SQL-92 Message Selectors: Filter messages server-side with `region = \'eu\' AND priority >= 5 AND amount BETWEEN 100 AND 5000`.',
          'Nondestructive Queue Browser (`QueueBrowser`): Inspect pending messages without locking or consuming them.',
          'Delivery Delay (`setDeliveryDelay`), Message Grouping (`JMSXGroupID`), Shared Durable Subscriptions, and XA 2PC transactions.',
        ],
        code: {
          label: 'Java — Apache Qpid JMS 2.0 Connection',
          body: `var factory = new JmsConnectionFactory("amqp://aether.internal.corp:5672");
try (JMSContext ctx = factory.createContext("billing-svc", System.getenv("AETHER_TOKEN"))) {
    Queue q = ctx.createQueue("billing.invoices");
    ctx.createProducer()
       .setProperty("region", "apac")
       .setDeliveryDelay(5_000)
       .send(q, "{\\"invoice\\":\\"INV-402\\"}");

    try (JMSConsumer c = ctx.createConsumer(q, "region = 'apac'")) {
        System.out.println("Received: " + c.receiveBody(String.class, 3000));
    }
}`,
        },
      },
    ],
  },

  'mqtt-iot': {
    slug: 'mqtt-iot',
    category: 'protocols',
    title: 'MQTT 5.0 IoT & WebSocket Gateway',
    description:
      'Scale to hundreds of thousands of MQTT 3.1.1 / 5.0 IoT devices and browser WebSocket clients with O(depth) Segment Trie routing, $share groups, and ~2 KiB idle RSS.',
    lead:
      'Built for connected vehicles, industrial gateways, and real-time browser push. AetherMQ combines an O(depth) Segment Trie router with automatic idle buffer shrinking so massive IoT fleets run on minimal hardware.',
    sections: [
      {
        heading: 'MQTT 3.1 / 3.1.1 / 5.0 Feature Coverage',
        table: {
          headers: ['Capability', 'Support', 'Production Detail'],
          rows: [
            ['QoS 0 / 1 / 2', 'Full', 'In-flight PUBACK / PUBREC / PUBREL / PUBCOMP state with WAL persistence'],
            ['Topic Wildcards (`+`, `#`)', 'O(depth) Trie', 'Zero linear subscription scanning even with 100k+ wildcard subscribers'],
            ['Shared Subscriptions', '`$share/{group}/{topic}`', 'Round-robin load balancing across backend microservice pools'],
            ['Atomic Client Takeover', 'MQTT 5.0 `0x8E`', 'Duplicate ClientID cleanly kicks previous session with Session Taken Over reason'],
            ['Retained & LWT', 'Full', 'Persisted retained topics + Last Will & Testament with Will Delay Interval'],
            ['WebSocket Transport', '`GET /mqtt` on `:9443`', 'Native RFC 6455 binary frames for browser MQTT.js & Paho JS clients'],
          ],
        },
      },
      {
        heading: 'Shared Subscriptions & MQTT 5.0 Auth Example',
        code: {
          label: 'JavaScript — MQTT.js over WebSocket / TCP with API Token',
          body: `import mqtt from 'mqtt';

// Browser WebSocket: wss://aether.internal.corp:9443/mqtt
// Native TCP / TLS:  mqtts://aether.internal.corp:1883
const client = mqtt.connect('mqtt://127.0.0.1:1883', {
  protocolVersion: 5,
  clientId: 'telemetry-worker-01',
  username: 'iot-ingest',
  password: process.env.AETHER_API_TOKEN,
  clean: false,
  properties: { sessionExpiryInterval: 3600 },
});

client.on('connect', () => {
  // Load-balance telemetry across a horizontal worker group
  client.subscribe('$share/ingestors/fleet/+/telemetry', { qos: 1 });
});

client.on('message', (topic, payload, packet) => {
  console.log(topic, payload.toString(), packet.properties?.userProperties);
});`,
        },
        callout: {
          type: 'tip',
          title: 'Live Inspection with MQTT Lens',
          text: 'Open the Web Console → MQTT Lens tab to inspect active ClientIDs, retained topics, `$share` groups, and test live wildcard publishes without installing external desktop tools.',
        },
      },
    ],
  },

  aetherwire: {
    slug: 'aetherwire',
    category: 'protocols',
    title: 'AetherWire v1 Binary Spec & SDKs',
    description:
      'Wire-level specification for AetherWire v1: 16-byte little-endian header, 9 OpCodes, FrameBatch vectorization, and minimal Rust, Python, and Go clients achieving 15.08M msg/s.',
    lead:
      'When AMQP or Kafka framing overhead is too heavy—such as quantitative trading, AI inference buses, or local sidecar IPC—AetherWire v1 eliminates framing overhead with a 16-byte little-endian header and vectorized batching.',
    sections: [
      {
        heading: '16-Byte Little-Endian Frame Layout',
        paragraphs: [
          'AetherWire v1 runs on the standard `:5672` auto-sniff port, TLS `:5671`, or local Unix Domain Sockets (`--uds /run/aether.sock`). Connection handshake requires only sending the 4-byte magic prefix `AMQ1` (`0x41 0x4D 0x51 0x31`).',
        ],
        table: {
          headers: ['Byte Offset', 'Width', 'Field', 'Description'],
          rows: [
            ['0..4', 'u32 LE', 'magic', '0x31514D41 ("AMQ1" on wire)'],
            ['4', 'u8', 'opcode', 'Operation code (0x01..0x09)'],
            ['5', 'u8', 'flags', 'Bit 0: durable, Bit 1: need_ack, Bit 2: compressed'],
            ['6..8', 'u16 LE', 'queue_len', 'UTF-8 queue name length in bytes'],
            ['8..12', 'u32 LE', 'payload_len', 'Total payload bytes (or concatenated batch body)'],
            ['12..16', 'u32 LE', 'seq_or_count', 'Correlation sequence ID (or batch item count for Op 0x08)'],
          ],
        },
      },
      {
        heading: '9 Core OpCodes',
        table: {
          headers: ['OpCode', 'Name', 'Direction', 'Purpose'],
          rows: [
            ['0x01', 'AUTH', 'C → S', 'Authenticate with password, amq_tok_* API Token, or JWT'],
            ['0x02', 'PUB', 'C → S', 'Publish single message'],
            ['0x03', 'SUB', 'C → S', 'Subscribe to queue with prefetch credit'],
            ['0x04', 'DELIVER', 'S → C', 'Server pushes message frame to consumer'],
            ['0x05', 'ACK', 'C → S', 'Acknowledge delivery by sequence/message ID'],
            ['0x06', 'NACK', 'C → S', 'Reject / requeue delivery'],
            ['0x07', 'PING / PONG', 'Both', 'Zero-payload keepalive heartbeat'],
            ['0x08', 'PUB_BATCH', 'C → S', 'Vectorized batch publish (up to 64+ frames per syscall)'],
            ['0x09', 'ACK_RESP / ERR', 'S → C', 'Confirm batch commit or structured error code (incl. 429 quota)'],
          ],
        },
      },
      {
        heading: 'Minimal Python Client (Zero Dependencies)',
        code: {
          label: 'Python — AetherWire v1 Single Publish',
          body: `import socket, struct

def aether_publish(sock, queue: str, payload: bytes, seq: int = 1):
    q = queue.encode('utf-8')
    # Magic "AMQ1", Op 0x02 (PUB), Flags 0x02 (need_ack), queue_len, payload_len, seq
    header = struct.pack('<4sBBHII', b'AMQ1', 0x02, 0x02, len(q), len(payload), seq)
    sock.sendall(header + q + payload)

with socket.create_connection(('127.0.0.1', 5672)) as s:
    aether_publish(s, 'alpha.ticks', b'{"sym":"NVDA","px":142.85}', seq=1)`,
        },
        callout: {
          type: 'note',
          title: 'Measured Throughput (4 vCPU, 256B Payload, Batch64)',
          text: 'UDS (`--uds`): 15.08M msg/s peak RAM. Loopback/TCP: 12.87M msg/s peak RAM, 4.41M msg/s with Async WAL persistence enabled.',
        },
      },
    ],
  },

  'kafka-ibmmq': {
    slug: 'kafka-ibmmq',
    category: 'protocols',
    title: 'Kafka, IBM MQ, OpenWire & STOMP',
    description:
      'Connect Apache Kafka producers/consumers (with SASL PLAIN), legacy IBM MQ FAP (:1414) & REST v1/v2/v3 applications, ActiveMQ OpenWire, and STOMP 1.2 WebSockets.',
    lead:
      'Enterprise estates rarely run just one messaging stack. AetherMQ speaks native Kafka, IBM MQ, ActiveMQ OpenWire, and STOMP 1.2 wire protocols out of the box—letting legacy and modern services share data without glue middleware.',
    sections: [
      {
        heading: 'Kafka Wire Protocol (:9092) + SASL PLAIN',
        paragraphs: [
          'Connect `kafka-clients`, `librdkafka`, Go `franz-go`/`sarama`, Flink, or Vector directly to port `:9092`. AetherMQ implements ApiVersions, Metadata, Produce, Fetch, ListOffsets, FindCoordinator, JoinGroup, SyncGroup, Heartbeat, OffsetCommit, OffsetFetch, and SASL PLAIN authentication (supporting passwords, `amq_tok_*` API Tokens, and JWTs).',
        ],
        code: {
          label: 'Shell — Produce & Consume with kcat (librdkafka)',
          body: `# Produce with SASL PLAIN (using username + API Token)
echo '{"event":"click","uid":42}' | kcat -P -b 127.0.0.1:9092 -t web.events \\
  -X security.protocol=SASL_PLAINTEXT \\
  -X sasl.mechanisms=PLAIN \\
  -X sasl.username=analytics-svc \\
  -X sasl.password="amq_tok_7f2a1b3c_..."

# Consume from beginning
kcat -C -b 127.0.0.1:9092 -t web.events -o beginning -c 1`,
        },
      },
      {
        heading: 'IBM MQ FAP (:1414) & Messaging REST v1/v2/v3',
        paragraphs: [
          'Replace expensive IBM MQ license footprints with zero rewrite to C, COBOL, or Java MQI clients:',
        ],
        bullets: [
          'Native FAP TSH/TSHM Frames: Preserves `MQMD` (`MsgId`, `CorrelId`, `ReplyToQ`, `Persistence`, `Expiry`) and `MQRFH2` headers.',
          'CCSID Character Transcoding: Built-in EBCDIC/ASCII/UTF-8 transcoding (CCSID 37, 500, 819, 1208, 1381/GBK) at wire speed.',
          'IBM MQ REST API Compatibility: Supports `/ibmmq/rest/v1|v2|v3/messaging/qmgr/{qmgr}/queue/{queue}/message` on `:9443` with SIMD Keep-Alive HTTP parsing.',
        ],
      },
      {
        heading: 'ActiveMQ OpenWire (:61616) & STOMP 1.2 (:5672 / /ws)',
        bullets: [
          'OpenWire: Drop-in support for `activemq-client` 5.x (`tcp://host:61616` or sniffed on `:5672`) with `WireFormatInfo`, `ConnectionInfo` auth, transactions, and `MessageAck`.',
          'STOMP 1.2: Connect via raw TCP on `:5672` or browser WebSocket at `ws://host:9443/ws` with full `CONNECT`/`SEND`/`SUBSCRIBE`/`ACK`/`BEGIN`/`COMMIT` frames and SQL Selector headers.',
        ],
      },
    ],
  },

  'auth-tokens-quotas': {
    slug: 'auth-tokens-quotas',
    category: 'security',
    title: 'Auth, API Tokens, JWT, ACL & Quotas',
    description:
      'Unified multi-credential authentication (PBKDF2 passwords, SCRAM-SHA-256/512, RocketMQ HMAC-SHA1, scoped amq_tok_* API Tokens, HS256 JWT sub claims), 5-dimensional Resource ACLs, and lock-free atomic rate quotas across all 10 protocols.',
    lead:
      'AetherMQ enforces one unified identity, permission, and rate-limiting plane across AMQP, MQTT, Kafka, OpenWire, STOMP, AetherWire, REST, and Web Console—with zero lock contention on hot paths.',
    sections: [
      {
        heading: 'Three Unified Credential Modes',
        table: {
          headers: ['Credential Mode', 'Format / Header', 'Identity (`sub`)', 'Best Use Case'],
          rows: [
            ['1. Username + Password', 'PBKDF2-HMAC-SHA256 (per-user salt) via Basic Auth / SASL / CONNECT', '`usr:<username>`', 'Interactive admins, legacy apps, RabbitMQ/MQTT migration'],
            ['2. Scoped API Token', '`amq_tok_<id8>_<secret32>` (Bearer header OR password field)', '`tok:<id8>@<owner>`', 'Microservices, CI/CD, IoT gateways, per-service rotation & quotas'],
            ['3. External / Local JWT', 'HS256 signed JWT (`Authorization: Bearer <jwt>` or password)', 'JWT `sub` claim (e.g. `svc-billing` / OIDC user)', 'SSO / IdP federation, short-lived zero-trust workloads'],
          ],
        },
        callout: {
          type: 'tip',
          title: 'Drop-In API Tokens for Legacy Protocols',
          text: 'Protocols that only have a username/password slot (AMQP 0-9-1, MQTT, Kafka SASL PLAIN, OpenWire, STOMP) automatically accept `amq_tok_*` or a JWT inside the password field with no client SDK changes.',
        },
      },
      {
        heading: '5-Dimensional Resource ACL & Effective Intersections',
        paragraphs: [
          'Every user and API Token can be restricted across 5 fine-grained dimensions. When an API Token is issued by a user, its effective permissions are strictly intersected with the owner’s policies (`effective = owner ∩ token`), preventing privilege escalation.',
        ],
        bullets: [
          'Queue / Topic Glob Patterns: Separate `allow_publish`, `allow_consume`, and `allow_browse` lists (e.g. `orders.*`, `iot/site-a/#`).',
          'Explicit Deny Precedence (`deny_resources`): Deny rules always override allow wildcards (e.g. allow `orders.*` while denying `orders.audit.*`).',
          'Protocol Whitelist (`allowed_protocols`): Pin a token exclusively to `["mqtt"]` or `["amqp091", "rest"]` so leaked IoT credentials cannot access Kafka or admin REST.',
          'CIDR Network Allowlist (`allowed_cidrs`): Restrict credentials to private VPC subnets such as `["10.20.0.0/16", "127.0.0.1/32"]`.',
          'Expiration & One-Click Revocation: Set `expires_at` on tokens and revoke instantly via REST or Web Console (persisted to PostgreSQL when configured).',
        ],
      },
      {
        heading: 'Lock-Free Atomic Per-Principal Quotas',
        paragraphs: [
          'Protect multi-tenant clusters from noisy neighbors without mutex contention. Each user or API Token supports 5 independent atomic limits evaluated at nanosecond cost:',
        ],
        table: {
          headers: ['Quota Field', 'Scope', 'Enforcement Response'],
          rows: [
            ['`max_connections`', 'Concurrent active sockets per principal', 'Rejects new connect (REST `429` / MQTT `0x89` / AMQP `403`)'],
            ['`max_publish_msg_per_sec`', '1-second lock-free sliding window', 'Throttles excess publishes immediately (`429 Too Many Requests`)'],
            ['`max_publish_bytes_per_sec`', 'Ingress bandwidth cap (bytes/sec)', 'Prevents large-payload saturation across shared NICs'],
            ['`max_consume_msg_per_sec`', 'Egress consume rate cap', 'Protects downstream databases from burst drain storms'],
            ['`max_message_bytes`', 'Single message payload cap', 'Rejects oversized payloads before memory allocation'],
          ],
        },
      },
      {
        heading: 'Creating Passwords, Scoped API Tokens & JWT Config',
        code: {
          label: 'Shell — Hash Password & Mint a Scoped API Token',
          body: `# 1. Generate a PBKDF2-HMAC-SHA256 password hash for aether.json
aether hash-password "ChangeMe-Prod-2026!"

# 2. Exchange username/password for an HS256 JWT (carrying structured sub + ACL + quota claims)
curl -s -X POST http://127.0.0.1:9443/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"username":"admin","password":"ChangeMe-Prod-2026!"}' | jq

# 3. Mint a scoped API Token with 5-dim ACL + lock-free atomic rate quotas
curl -s -X POST http://127.0.0.1:9443/api/v1/tokens \\
  -u admin:ChangeMe-Prod-2026! \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "iot-gateway-east",
    "roles": ["developer"],
    "ttl_secs": 2592000,
    "allow_publish": ["iot/east/#"],
    "allow_consume": ["cmd/east/#"],
    "allow_browse": ["iot/east/#"],
    "deny_resources": ["iot/east/admin/#"],
    "allowed_protocols": ["mqtt"],
    "allowed_cidrs": ["10.40.0.0/16"],
    "quota": {
      "max_connections": 500,
      "max_publish_msg_per_sec": 5000,
      "publish_burst": 8000,
      "max_publish_bytes_per_sec": 10485760,
      "max_message_bytes": 65536
    }
  }' | jq`,
        },
        callout: {
          type: 'warn',
          title: 'Token Secret Shown Once',
          text: 'Only the SHA-256 hash of the API Token secret is stored on disk or in PostgreSQL. Save the returned `token` string (`amq_tok_...`) into your secrets manager immediately upon creation.',
        },
      },
    ],
  },

  'plugins-transactions': {
    slug: 'plugins-transactions',
    category: 'security',
    title: 'Dynamic Plugins, Audit & XA 2PC',
    description:
      'Extend AetherMQ with C-ABI Native, Embedded, and Webhook plugins; track every configuration change with PostgreSQL versioned rollback; and run distributed XA 2PC transactions.',
    lead:
      'Enterprise messaging demands extensibility without forking the broker, provable audit trails for compliance, and atomic two-phase commit across databases and queues.',
    sections: [
      {
        heading: 'Three-Tier Dynamic Plugin Architecture',
        table: {
          headers: ['Plugin Tier', 'Runtime', 'Latency Overhead', 'Ideal Use Case'],
          rows: [
            ['1. Native C-ABI (`.so`/`.dylib`)', 'In-process dynamic library', '< 1 µs', 'Custom wire auth, payload encryption, schema validation on hot path'],
            ['2. Embedded Hook Pipeline', 'Built-in declarative rules', '< 5 µs', 'Header enrichment, PII masking, topic rewrite, dead-letter routing'],
            ['3. Async HTTP Webhook', 'Out-of-process HTTP/2 worker', 'Async (non-blocking)', 'External SIEM alerts, Slack/PagerDuty ops triggers, billing events'],
          ],
        },
      },
      {
        heading: 'PostgreSQL Audit History & One-Click Config Rollback',
        paragraphs: [
          'When connected to a PostgreSQL metadata store, every user/token mutation, ACL edit, queue topology change, and plugin update is recorded as an immutable revision with actor `sub`, timestamp, client IP, and JSON diff. Operators can roll back a bad ACL or quota change in one click from the Web Console or REST API.',
        ],
        code: {
          label: 'Shell — Inspect Audit Revisions & Rollback',
          body: `# List recent configuration version snapshots
curl -s "http://127.0.0.1:9443/api/v1/versions?limit=10" \\
  -H "Authorization: Bearer amq_tok_admin_..." | jq

# Roll back configuration to version 42
curl -s -X POST http://127.0.0.1:9443/api/v1/versions/42/rollback \\
  -H "Authorization: Bearer amq_tok_admin_..." | jq`,
        },
      },
      {
        heading: 'Distributed XA 2PC Transactions',
        paragraphs: [
          'AetherMQ supports full X/Open XA two-phase commit (`XA_START`, `XA_END`, `XA_PREPARE`, `XA_COMMIT`, `XA_ROLLBACK`, `XA_RECOVER`) over AMQP 1.0/JMS, IBM MQ FAP, and OpenWire. Prepared transaction branches are durably persisted to the WAL and Multi-Raft log so Transaction Managers can recover in-doubt branches cleanly after any node restart.',
        ],
      },
    ],
  },

  operations: {
    slug: 'operations',
    category: 'operations',
    title: 'Web Console, SSH TUI & Ops SOPs',
    description:
      'Operate AetherMQ day-two using the 10-module embedded Web Console, SSH aether top/ctl, Prometheus metrics, Preflight alert banners, and 6 production troubleshooting SOPs.',
    lead:
      'Every AetherMQ binary embeds full observability out of the box—from a dark/light Web Console and SSH terminal monitor to structured Prometheus metrics and actionable OS Preflight alerts.',
    sections: [
      {
        heading: '10-Module Embedded Web Console (`:9443`)',
        bullets: [
          'Overview & Preflight Banner: Live ingress/egress msg/s, P50/P99 latency, RSS memory, and an expandable amber warning banner whenever OS/TLS Preflight checks detect misconfigurations.',
          'Queues & Topics Explorer: Inspect queue depth, in-flight count, DLX bindings, non-destructive Browse, and live Publish testing.',
          'MQTT Lens: View active IoT sessions, `$share` groups, Retained messages, and ClientID takeover logs.',
          'Security & API Tokens: Manage PBKDF2 users, mint/revoke `amq_tok_*` tokens with 5-dim ACLs & rate quotas, and view audit logs.',
          'Cluster, Plugins & Prometheus: Inspect Multi-Raft leader distribution, manage plugins, and scrape `/metrics`.',
        ],
      },
      {
        heading: 'SSH TUI (`aether top`) & Scriptable CLI (`aether ctl`)',
        code: {
          label: 'Shell — Day-Two Terminal Operations',
          body: `# Live terminal dashboard (works over SSH with zero browser needed)
aether top --url http://127.0.0.1:9443 --user admin --pass 'ChangeMe-Prod-2026!'

# CLI fleet administration
aether ctl --url http://127.0.0.1:9443 stats
aether ctl --url http://127.0.0.1:9443 queues
aether ctl --url http://127.0.0.1:9443 purge dead.letters
aether ctl validate-config /etc/aether/aether.json

# Scrape Prometheus metrics
curl -s http://127.0.0.1:9443/metrics | grep -E "aether_(messages|connections|rss)"`,
        },
      },
      {
        heading: '6 Production Troubleshooting SOPs',
        table: {
          headers: ['Symptom / Alert', 'First Check', 'Resolution SOP'],
          rows: [
            ['1. `EMFILE` / Connection Refused spikes', 'Check `preflight_warnings` in `/api/v1/system`', 'Raise container `--ulimit nofile=262144:524288` & `somaxconn=65535`'],
            ['2. Higher WAL Latency than baseline', 'Check `io_uring` & filesystem in `/api/v1/system`', 'Enable `io_uring` seccomp + `memlock=-1`, move `--data-dir` off overlayfs to local NVMe'],
            ['3. Queue Depth Growing Continuously', 'Inspect `in_flight` vs `consumers` in Console', 'Scale consumers, increase `Basic.Qos` prefetch, or check consumer ACK timeouts'],
            ['4. Clients Receiving `429` / Quota Throttled', 'Check per-principal quota metrics & audit log', 'Increase `max_publish_msg_per_sec` / `max_connections` on the API Token or fix client retry storm'],
            ['5. RSS Approaching `--memory-mb`', 'Inspect largest queues & Cold Offload status', 'Enable S3/PG Cold Offload or tighten queue `max-length` / message TTL'],
            ['6. TLS Certificate Expiry Warning (<30d)', 'Check Preflight banner in Console / `aether top`', 'Deploy renewed cert/key and trigger hot TLS reload without dropping active connections'],
          ],
        },
      },
    ],
  },

  'ai-mcp': {
    slug: 'ai-mcp',
    category: 'operations',
    title: 'AI Agent MCP (15 Tools) & Filtered SSE',
    description:
      'Connect Claude, Cursor, or enterprise AIOps agents to AetherMQ via 15 built-in JSON-RPC 2.0 MCP tools and consume SQL-92 filtered real-time SSE event streams.',
    lead:
      'AetherMQ is AI-native out of the box: expose 15 RBAC-governed Model Context Protocol (MCP) tools directly from the broker, and stream SQL-filtered queue events to AI agents via Server-Sent Events (SSE).',
    sections: [
      {
        heading: '15 Built-In MCP JSON-RPC 2.0 Tools',
        paragraphs: [
          'Connect any MCP-compatible host (Claude Desktop, Cursor, or custom agent frameworks) directly via `aether mcp` (stdio bridge) or HTTP JSON-RPC at `POST /mcp`. Every MCP call respects AetherMQ RBAC and API Token scopes.',
        ],
        table: {
          headers: ['Category', 'Built-In MCP Tools'],
          rows: [
            ['Cluster & Diagnostics', '`system_status`, `preflight_report`, `cluster_topology`, `metrics_snapshot`'],
            ['Queue & Message Inspection', '`list_queues`, `inspect_queue`, `browse_messages`, `publish_message`, `purge_queue`'],
            ['MQTT & Connections', '`list_connections`, `mqtt_sessions`, `mqtt_retained_topics`'],
            ['Security & Audit', '`list_tokens`, `audit_history`, `rollback_config`'],
          ],
        },
        code: {
          label: 'JSON — Cursor / Claude Desktop MCP Config',
          body: `{
  "mcpServers": {
    "aethermq-prod-readonly": {
      "command": "/usr/local/bin/aether",
      "args": ["mcp", "--url", "https://aether.internal.corp:9443"],
      "env": {
        "AETHER_TOKEN": "amq_tok_readonly_..."
      }
    }
  }
}`,
        },
      },
      {
        heading: 'SQL-92 Filtered SSE Event Streams',
        paragraphs: [
          'AI agents and serverless workflows can subscribe to real-time queue events over standard HTTP SSE with server-side SQL-92 filtering and deterministic `max_events` / `timeout_ms` clean shutdown (avoiding hung connections in agent tool loops):',
        ],
        code: {
          label: 'Shell — Filtered SSE Subscription for Agents',
          body: `curl -N -H "Authorization: Bearer amq_tok_agent_..." \\
  "http://127.0.0.1:9443/api/v1/queues/alerts.prod/stream?selector=severity%3D'critical'&max_events=20&timeout_ms=15000"`,
        },
        callout: {
          type: 'tip',
          title: 'Least-Privilege AI Agent Tokens',
          text: 'Always issue a dedicated `amq_tok_*` API Token for AI Agents with `allow_browse` only (omitting `allow_consume` and admin permissions) and a tight `max_consume_msg_per_sec` quota.',
        },
      },
    ],
  },
};
