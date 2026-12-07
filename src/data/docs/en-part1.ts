import type { DocContent } from './types';

export const DOCS_EN_PART1: Record<string, DocContent> = {
  quickstart: {
    slug: 'quickstart',
    category: 'getting-started',
    title: 'Quickstart (60 Seconds)',
    description:
      'Launch the single-binary AetherMQ broker, verify multi-protocol pub/sub across AMQP, MQTT, and REST, and open the built-in Web Console and SSH TUI.',
    lead:
      'AetherMQ ships as a single self-contained native binary (`aether`) with zero JVM, zero Erlang VM, and zero external ZooKeeper or etcd dependencies. Start it in seconds and connect existing clients immediately.',
    sections: [
      {
        heading: '1. Start Your First Broker',
        paragraphs: [
          'Download the static release binary for Linux (x86_64 / aarch64) or macOS (Apple Silicon) and launch `aether serve`. Out of the box, port `:5672` auto-sniffs AMQP 0-9-1, AMQP 1.0, MQTT 3.1.1/5.0, STOMP 1.2, OpenWire, and AetherWire v1 on the same listener, while `:9443` serves the embedded Web Console, REST v1 API, Prometheus metrics, SSE, and AI MCP.',
        ],
        code: {
          label: 'Shell — Launch AetherMQ',
          body: `chmod +x ./aether
./aether serve \\
  --shards 4 \\
  --data-dir ./aether-data \\
  --sync-mode async \\
  --bind 0.0.0.0:5672 \\
  --mqtt-bind 0.0.0.0:1883 \\
  --kafka-bind 0.0.0.0:9092 \\
  --rest-bind 0.0.0.0:9443 \\
  --max-connections 10000

# Verify health, OS telemetry & Preflight diagnostics
curl -s http://127.0.0.1:9443/api/v1/system | jq '{preflight, preflight_auto_fixes, preflight_warnings}'`,
        },
        callout: {
          type: 'tip',
          title: 'Automatic OS Preflight Tuning',
          text: 'On startup, `aether serve` automatically raises soft RLIMIT_NOFILE when hard limits allow, and reports actionable warnings if container memlock, seccomp io_uring, or somaxconn need tuning.',
        },
      },
      {
        heading: '2. Publish & Consume via REST in 10 Seconds',
        paragraphs: [
          'Queues are auto-created on first publish or can be pre-declared via REST, AMQP, or `aether ctl`. Send a message over HTTP and consume it immediately:',
        ],
        code: {
          label: 'Shell — Publish, Browse & Consume',
          body: `# 1. Publish a JSON event (with priority header)
curl -s -X POST http://127.0.0.1:9443/api/v1/queues/orders.new/messages \\
  -H "Content-Type: application/json" \\
  -H "X-Aether-Priority: 7" \\
  -d '{"order_id":"ORD-9001","amount":199.5}'

# 2. Non-destructive browse (inspect without removing)
curl -s "http://127.0.0.1:9443/api/v1/queues/orders.new/browse?limit=5" | jq

# 3. Consume (destructive pop, optional wait_ms long-poll)
curl -s -X DELETE "http://127.0.0.1:9443/api/v1/queues/orders.new/messages?wait_ms=1000" | jq`,
        },
      },
      {
        heading: '3. Test Cross-Protocol Pub/Sub (MQTT → AMQP)',
        paragraphs: [
          'Because all 10 protocols share one zero-copy Dual-Pool storage engine, a message published by an IoT device over MQTT can be consumed directly by a RabbitMQ/AMQP backend worker or inspected via REST with zero external bridge process.',
        ],
        code: {
          label: 'Shell — Cross-Protocol Test',
          body: `# Publish via MQTT 5.0 (mosquitto_pub or any MQTT client)
mosquitto_pub -h 127.0.0.1 -p 1883 -V mqttv5 -t "orders/new" -m '{"device":"gw-01","temp":24.3}'

# Or publish via Python Pika (AMQP 0-9-1) on :5672 with zero code changes:
python3 -c "
import pika
conn = pika.BlockingConnection(pika.ConnectionParameters('127.0.0.1', 5672))
ch = conn.channel()
ch.queue_declare(queue='orders.new', durable=True)
ch.basic_publish(exchange='', routing_key='orders.new', body=b'hello from AMQP')
conn.close()
"`,
        },
      },
      {
        heading: '4. Open the Embedded Web Console & SSH TUI',
        paragraphs: [
          'No separate management plugin or Grafana stack is required to get started. Point your browser to `http://127.0.0.1:9443/` for the 10-module Web Console, or attach a zero-dependency terminal dashboard over SSH:',
        ],
        bullets: [
          'Web Console (`http://127.0.0.1:9443/console`): Overview metrics, Preflight warning banner, Queue Explorer, Live Publish/Browse, MQTT Lens, API Tokens, Audit Trail, and Cluster topology.',
          'SSH TUI (`./aether top --url http://127.0.0.1:9443`): Live throughput, P99 latency, queue depth, RSS memory, and Preflight status right inside your terminal.',
          'CLI Control (`./aether ctl queues` / `./aether ctl stats`): Scriptable fleet management for CI/CD and shell automation.',
        ],
        callout: {
          type: 'note',
          title: 'Next Steps',
          text: 'Ready for production? Continue to Installation & OS Preflight Tuning, then enable Authentication, API Tokens & Quotas before exposing port :5672 or :9443 on 0.0.0.0.',
        },
      },
    ],
  },

  installation: {
    slug: 'installation',
    category: 'getting-started',
    title: 'Installation & OS Preflight Tuning',
    description:
      'Production deployment patterns for Linux systemd, Docker, and Kubernetes StatefulSets, plus AetherMQ startup OS/kernel Preflight checks and one-line tuning fixes.',
    lead:
      'Default container and Linux limits (`nofile=1024`, `memlock=64 KiB`, restrictive seccomp) silently bottleneck high-concurrency brokers. AetherMQ runs an automatic Preflight suite on every startup so issues are fixed or surfaced before traffic arrives.',
    sections: [
      {
        heading: 'Supported Platforms & Hardware Sizing',
        table: {
          headers: ['Environment', 'Architecture', 'Recommended Kernel', 'Notes'],
          rows: [
            ['Linux Production (Bare-Metal / VM)', 'x86_64, aarch64 (musl/glibc)', 'Linux 5.10+ (io_uring)', 'Full registered-buffer io_uring WAL & zero-copy networking'],
            ['Docker / Kubernetes StatefulSet', 'linux/amd64, linux/arm64', 'Linux 5.10+ host kernel', 'Mount local NVMe PVC; set ulimits & seccomp profile'],
            ['macOS Dev / Local Evaluation', 'Apple Silicon (aarch64)', 'macOS 13+', 'kqueue + POSIX WAL fallback; full 10-protocol compatibility'],
          ],
        },
      },
      {
        heading: 'Docker Production Run Command',
        paragraphs: [
          'Pass explicit `nofile`, `memlock`, `somaxconn`, and an `io_uring`-compatible seccomp profile so AetherMQ activates full kernel acceleration instead of falling back to POSIX I/O:',
        ],
        code: {
          label: 'Shell — Tuned Docker Container',
          body: `docker run -d --name aethermq \\
  --ulimit nofile=262144:524288 \\
  --ulimit memlock=-1:-1 \\
  --sysctl net.core.somaxconn=65535 \\
  --sysctl net.ipv4.ip_local_port_range="1024 65535" \\
  --security-opt seccomp=unconfined \\
  -v /mnt/nvme/aether-data:/var/lib/aether \\
  -v /etc/aether/aether.json:/etc/aether/aether.json:ro \\
  -p 5672:5672 -p 1883:1883 -p 9092:9092 -p 9443:9443 \\
  aethermq/aether:1.0 serve \\
    --shards 4 \\
    --data-dir /var/lib/aether \\
    --sync-mode sync \\
    --bind 0.0.0.0:5672 \\
    --mqtt-bind 0.0.0.0:1883 \\
    --kafka-bind 0.0.0.0:9092 \\
    --rest-bind 0.0.0.0:9443 \\
    --auth-required \\
    --config /etc/aether/aether.json`,
        },
      },
      {
        heading: 'Linux systemd Service Unit',
        code: {
          label: '/etc/systemd/system/aethermq.service',
          body: `[Unit]
Description=AetherMQ High-Performance Multi-Protocol Message Broker
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=aether
Group=aether
ExecStart=/usr/local/bin/aether serve --shards 4 --data-dir /var/lib/aether --config /etc/aether/aether.json --auth-required
Restart=on-failure
RestartSec=2s
LimitNOFILE=524288
LimitMEMLOCK=infinity
OOMScoreAdjust=-500

[Install]
WantedBy=multi-user.target`,
        },
      },
      {
        heading: 'Startup OS/Kernel Preflight Checks (Automatic)',
        paragraphs: [
          'Every time `aether serve` boots, it inspects 7 critical OS, container, storage, and security boundaries. Safe adjustments happen automatically; host-level gaps emit structured warnings exposed in logs, `GET /api/v1/system`, `GET /api/v1/stats`, the Web Console top amber banner, and `aether top`.',
        ],
        table: {
          headers: ['Preflight Check', 'Auto-Fix / Threshold', 'Actionable Fix Recommendation'],
          rows: [
            ['RLIMIT_NOFILE', 'Auto-raises soft limit up to min(hard, 262144); warns if < max_connections + 1024', '--ulimit nofile=262144:524288 or LimitNOFILE=524288'],
            ['RLIMIT_MEMLOCK & io_uring', 'Detects seccomp EPERM or low memlock causing POSIX fallback', 'Allow io_uring_setup/enter/register in seccomp + --ulimit memlock=-1:-1'],
            ['net.core.somaxconn', 'Warns if < 4096 (or < 16384 when max_connections >= 10000)', '--sysctl net.core.somaxconn=65535'],
            ['ip_local_port_range', 'Warns if available ephemeral ports < 30000', '--sysctl net.ipv4.ip_local_port_range="1024 65535"'],
            ['Memory Budget & Swap', 'Warns if --memory-mb > 85% cgroup/host RAM or Swap enabled in low-latency mode', 'Lower --memory-mb or disable swap (swapoff -a)'],
            ['Data Disk & Filesystem', 'Warns on low free space or overlayfs + sync WAL mode', 'Mount dedicated local NVMe volume / PVC'],
            ['Security & TLS Expiry', 'Warns if RBAC disabled on 0.0.0.0 bind or X.509 cert expires in < 30 days', 'Enable RBAC in aether.json & rotate TLS cert before expiry'],
          ],
        },
        callout: {
          type: 'warn',
          title: 'Do Not Run Sync WAL on Container overlayfs',
          text: 'OverlayFS write amplification degrades `fdatasync` latency by 5–20×. Always mount a dedicated local NVMe volume or Kubernetes local-path PVC at `--data-dir`.',
        },
      },
    ],
  },

  architecture: {
    slug: 'architecture',
    category: 'architecture',
    title: 'Shared-Nothing Engine & Cold Offload',
    description:
      'How AetherMQ achieves 15.08M msg/s AetherWire peak throughput, 2.85M msg/s AMQP Confirm throughput, and 104.5 MiB RSS via thread-per-core execution and zero-copy fan-out.',
    lead:
      'Traditional brokers suffer from JVM GC stop-the-world pauses, Erlang actor mailbox copies, or coarse global mutexes. AetherMQ is written in pure Rust with a Shared-Nothing event loop, reference-counted zero-copy payloads, and native Linux `io_uring` storage.',
    sections: [
      {
        heading: 'Core Architectural Pillars',
        bullets: [
          'Zero-Copy Payload Fan-Out: Incoming wire frames are sliced into immutable reference-counted buffers (`Bytes`). Delivering one message to 10,000 MQTT or AMQP subscribers performs zero payload memcpy.',
          'Single-Port Auto-Sniffing: Every TCP connection on `:5672` inspects the first 4–8 magic bytes in <50 ns and dispatches directly into the native state machine for AMQP 0-9-1, AMQP 1.0, MQTT 3.1.1/5.0, STOMP 1.2, OpenWire, or AetherWire v1.',
          'Vectored Batch I/O & Write Coalescing: Outbound frames are gathered into vectored writes (`writev` / `io_uring`), amortizing syscalls across dozens of frames under load.',
          'Idle Buffer Shrinking: Inactive IoT/MQTT connections shrink read/write buffers down to ~2 KiB RSS so 100k+ idle connections stay comfortably inside a small VM.',
        ],
      },
      {
        heading: 'Unified Queue & Dual-Pool Engine Across All 10 Protocols',
        paragraphs: [
          'Protocol parsers are thin zero-copy adapters sitting on top of one shared queue and topic engine. Every queue natively supports priorities (0–9), TTL expiration, Dead-Letter Exchanges (DLX), delayed delivery, message grouping (`JMSXGroupID`), SQL-92 property selectors, and non-destructive browse—regardless of which protocol produced the message.',
        ],
        table: {
          headers: ['Layer', 'Responsibility', 'Key Performance Property'],
          rows: [
            ['Ingress / Protocol Edge', 'TLS 1.3/mTLS termination, Auto-Sniff, frame decoding, Auth & Atomic Quota gate', 'Lock-free per-principal token buckets; zero heap churn on hot paths'],
            ['Routing & Exchange Core', 'AMQP Exchanges, O(depth) MQTT Segment Trie, SQL-92 Selector evaluation', 'Sub-microsecond routing without wildcard linear scans'],
            ['Hot Queue & Ring Store', 'In-memory priority/FIFO indices, in-flight consumer tracking, RAII disconnect cleanup', 'Deterministic cleanup on abrupt client drop (zero in-flight leaks)'],
            ['WAL & Multi-Raft Persistence', 'Linux io_uring registered-buffer WAL + 3/5-node Multi-Raft replication', '4.41M/s Async WAL; 186 ms automated leader failover'],
            ['Cold Tier Offload', 'Transparent spill of aged/backlogged segments to S3/MinIO or PostgreSQL', 'Keep hot RSS flat at ~100 MiB even with multi-TB consumer backlogs'],
          ],
        },
      },
      {
        heading: 'Transparent Cold Offload (S3 / MinIO / PostgreSQL)',
        paragraphs: [
          'When a downstream consumer goes offline for hours or days, traditional in-memory brokers hit OOM or swap-thrash. AetherMQ monitors memory high-watermarks (`--memory-mb`) and streams sealed tail segments asynchronously to object storage (S3/MinIO) or PostgreSQL while retaining lightweight index pointers. When the slow consumer catches up, AetherMQ prefetches cold blocks back seamlessly with zero client awareness.',
        ],
        code: {
          label: 'aether.json — Cold Tier Offload Snippet',
          body: `{
  "storage": {
    "memory_limit_mb": 4096,
    "offload_high_watermark_pct": 75,
    "cold_tier": {
      "backend": "s3",
      "bucket": "aether-cold-segments",
      "endpoint": "https://s3.internal.corp",
      "prefix": "prod-cluster-a/",
      "segment_size_mb": 64
    }
  }
}`,
        },
        callout: {
          type: 'note',
          title: 'Verified Benchmark Context',
          text: 'On a 4 vCPU container (256B payload): AetherWire Peak RAM achieves 15.08M msg/s (Batch64 UDS) / 12.87M msg/s (TCP); AMQP 0-9-1 Publisher Confirm achieves 2.85M msg/s (66× RabbitMQ under the same 4 vCPU workload) at 104.5 MiB RSS.',
        },
      },
    ],
  },

  durability: {
    slug: 'durability',
    category: 'architecture',
    title: 'Durability Tiers & Capacity Sizing',
    description:
      'Choose between Transient RAM, Async WAL, Sync fdatasync, and Multi-Raft quorum durability tiers, with capacity sizing formulas and production aether.json templates.',
    lead:
      'Not every workload needs synchronous cross-AZ fsync, and financial ledgers cannot afford RAM-only queues. AetherMQ lets you dial exact durability guarantees per broker or per queue class with predictable latency and hardware math.',
    sections: [
      {
        heading: 'Four Durability Tiers Compared',
        table: {
          headers: ['Tier', 'Write Path', 'Measured Throughput (4 vCPU)', 'Failure Guarantee', 'Best Fit'],
          rows: [
            ['1. Transient (RAM)', 'In-memory zero-copy ring only', '15.08M/s UDS · 12.87M/s TCP (AetherWire)', 'Fastest; lost on process crash', 'Telemetry, live quotes, ephemeral IoT pings'],
            ['2. Async WAL', 'io_uring sequential append + periodic flush', '4.41M/s (256B batch)', 'Survives process restart; bounded ms window on power loss', 'High-volume events, logs, analytics pipelines'],
            ['3. Sync WAL', 'Group-committed fdatasync before ACK', '180K–650K/s (NVMe dependent)', 'Zero confirmed message loss on node crash', 'Orders, webhooks, single-node durable queues'],
            ['4. Multi-Raft Quorum', 'Majority Raft log append + Sync WAL', '120K–420K/s (3-node local NVMe)', 'Zero loss across single-node / AZ failure (RPO = 0)', 'Payments, core banking, mission-critical ERP'],
          ],
        },
      },
      {
        heading: 'Capacity Sizing Formulas',
        paragraphs: [
          'Use these engineering baselines when sizing RAM and NVMe disk before a production rollout:',
        ],
        bullets: [
          'Active Connections RAM: `connections × 4 KiB` (idle MQTT shrinks to `~2 KiB`; active high-throughput AMQP/Kafka channels use `~16–32 KiB`). 100,000 idle IoT devices need only `~250 MiB` connection overhead.',
          'Hot Message Backlog RAM: `backlog_messages × (avg_payload_bytes + 128 B metadata) × 1.25`. Set `--memory-mb` to 65–75% of container RAM limit so the OS page cache and Cold Offload have clean headroom.',
          'WAL Disk Footprint: `peak_ingress_MB_s × retention_seconds × 1.35` (accounts for WAL framing and compaction slack). Always reserve at least `20%` free NVMe capacity.',
        ],
      },
      {
        heading: 'Production aether.json Template',
        code: {
          label: '/etc/aether/aether.json — Production Balanced Template',
          body: `{
  "node_id": 1,
  "listeners": {
    "unified": "0.0.0.0:5672",
    "mqtt": "0.0.0.0:1883",
    "kafka": "0.0.0.0:9092",
    "ibmmq": "0.0.0.0:1414",
    "rest": "0.0.0.0:9443"
  },
  "durability": {
    "mode": "sync_wal",
    "wal_group_commit_us": 250,
    "wal_segment_mb": 128,
    "min_free_disk_mb": 2048
  },
  "limits": {
    "memory_mb": 4096,
    "max_connections": 50000,
    "max_message_bytes": 16777216
  },
  "tls": {
    "cert_path": "/etc/aether/tls/server.crt",
    "key_path": "/etc/aether/tls/server.key",
    "min_version": "1.3"
  }
}`,
        },
        callout: {
          type: 'tip',
          title: 'Group Commit Sweet Spot',
          text: 'Setting `wal_group_commit_us` between `150` and `500` microseconds coalesces concurrent producer publishes into a single NVMe `fdatasync`, multiplying Sync WAL throughput by 4–8× with sub-millisecond P99 impact.',
        },
      },
    ],
  },

  clustering: {
    slug: 'clustering',
    category: 'architecture',
    title: 'Multi-Raft HA & Disaster Recovery',
    description:
      'Deploy 3-node or 5-node Multi-Raft clusters with 186 ms automated leader failover, zero external consensus services, and deterministic snapshot backup/restore.',
    lead:
      'AetherMQ embeds its own Multi-Raft consensus engine directly inside the broker binary. No ZooKeeper, no etcd, and no external coordinator cluster is required to achieve RPO=0 high availability.',
    sections: [
      {
        heading: 'How Multi-Raft Works in AetherMQ',
        paragraphs: [
          'Instead of funneling every queue through a single Raft bottleneck, AetherMQ partitions queues into independent Raft consensus groups. Each group elects its own leader across the 3-node or 5-node cluster, distributing write load and disk I/O horizontally across all nodes.',
        ],
        bullets: [
          'Zero External Dependencies: Peer discovery, Raft log replication, leader election, and snapshot transfer run natively over an authenticated intra-cluster RPC port (`:7000`).',
          'Sub-Second Failover (186 ms measured): When a leader node crashes or loses network quorum, followers detect heartbeat loss, elect a new leader, and resume serving producers/consumers in ~186 ms.',
          'Consistent Metadata & RBAC Sync: Users, API Tokens, ACL policies, queue definitions, and XA transaction logs replicate across quorum so failover never drops security rules.',
        ],
      },
      {
        heading: 'Launching a 3-Node Cluster',
        code: {
          label: 'Shell — 3-Node Multi-Raft Cluster Bootstrap',
          body: `# Node 1 (10.0.1.11)
aether serve --node-id 1 --raft-bind 10.0.1.11:7001 \\
  --raft-peers 1=10.0.1.11:7001,2=10.0.1.12:7002,3=10.0.1.13:7003 \\
  --raft-mode quorum-ram \\
  --data-dir /var/lib/aether --config /etc/aether/aether.json

# Node 2 (10.0.1.12)
aether serve --node-id 2 --raft-bind 10.0.1.12:7002 \\
  --raft-peers 1=10.0.1.11:7001,2=10.0.1.12:7002,3=10.0.1.13:7003 \\
  --raft-mode quorum-ram \\
  --data-dir /var/lib/aether --config /etc/aether/aether.json

# Node 3 (10.0.1.13)
aether serve --node-id 3 --raft-bind 10.0.1.13:7003 \\
  --raft-peers 1=10.0.1.11:7001,2=10.0.1.12:7002,3=10.0.1.13:7003 \\
  --raft-mode quorum-ram \\
  --data-dir /var/lib/aether --config /etc/aether/aether.json`,
        },
      },
      {
        heading: 'Topology & Quorum Recommendations',
        table: {
          headers: ['Cluster Size', 'Fault Tolerance', 'Recommended Layout', 'Notes'],
          rows: [
            ['3 Nodes (Standard HA)', 'Tolerates 1 node / 1 AZ loss', '3 Availability Zones (1 node per AZ)', 'Optimal balance of latency (<2 ms inter-AZ) and resilience'],
            ['5 Nodes (Mission-Critical)', 'Tolerates 2 simultaneous losses', '3 AZs (2+2+1) or 5 racks', 'Allows rolling maintenance while still surviving an unexpected crash'],
            ['Cross-Region DR', 'Full region outage', 'Async geo-replication / S3 snapshot sync', 'Avoid synchronous cross-region Raft unless WAN RTT < 15 ms'],
          ],
        },
      },
      {
        heading: 'Online Snapshot Backup & Restore',
        code: {
          label: 'Shell — Cluster Health & Snapshot Control',
          body: `# Inspect Multi-Raft leader distribution and replication state
aether ctl --url https://10.0.1.11:9443 cluster

# Planned zero-downtime leader transfer before rolling maintenance
aether ctl --url https://10.0.1.11:9443 transfer-leader --group 1 --target 2`,
        },
        callout: {
          type: 'warn',
          title: 'Always Use Odd Node Counts',
          text: 'Never deploy a 2-node or 4-node Raft cluster in production. A 2-node cluster has worse availability than a single node because losing either node breaks quorum.',
        },
      },
    ],
  },
};
