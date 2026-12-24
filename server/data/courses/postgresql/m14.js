export default {
  n: 14,
  title: 'Backup, Restore, Replication and High Availability',
  description: 'Backup strategies with RPO and RTO, logical backups with pg_dump, pg_dumpall and pg_restore, physical and incremental backups with pg_basebackup, WAL archiving and point-in-time recovery, backup tools (pgBackRest, Barman, WAL-G), streaming replication (synchronous and asynchronous), replication slots, logical replication and change data capture, failover and switchover with Patroni and repmgr, high-availability architectures, disaster recovery drills, and cloud HA.',
  intro: 'Disks fail, data centres lose power, people run DELETE without WHERE, and ransomware encrypts servers. The question is not whether something will go wrong but when. A company that can restore its data in minutes survives; one that cannot may lose its business. Backups and high availability are the insurance policy of every database.\n\nTwo numbers guide every decision. The Recovery Point Objective (RPO) is how much data you can afford to lose, such as "at most 5 minutes of transactions". The Recovery Time Objective (RTO) is how long you can be down, such as "back online within 15 minutes". PostgreSQL offers tools for every target: nightly dumps for small systems, continuous WAL archiving for point-in-time recovery, and streaming replicas with automatic failover for near-zero downtime.\n\nIn this module you will make and restore logical and physical backups, recover a database to a moment just before a mistake, build a replica, understand logical replication, and design high-availability and disaster recovery setups. Remember the golden rule: a backup you have never restored is not a backup.',
  objectives: [
    'Define RPO and RTO and choose a backup strategy that meets them.',
    'Create and restore logical backups with pg_dump, pg_dumpall and pg_restore.',
    'Take physical backups with pg_basebackup and set up WAL archiving and point-in-time recovery.',
    'Describe pgBackRest, Barman and WAL-G and when to use them.',
    'Build streaming replication, use replication slots, and set up logical replication.',
    'Design failover, high-availability and disaster recovery plans, and test them with drills.'
  ],
  terms: [
    ['RPO', 'Recovery Point Objective: the maximum acceptable data loss, measured in time.'],
    ['RTO', 'Recovery Time Objective: the maximum acceptable downtime.'],
    ['Logical backup', 'A dump of SQL or data (pg_dump) that can be restored to any compatible version.'],
    ['Physical backup', 'A copy of the data files (pg_basebackup) for fast full restores and PITR.'],
    ['WAL archiving', 'Continuously copying completed WAL files to safe storage.'],
    ['PITR', 'Point-in-time recovery: restoring a base backup and replaying WAL up to a chosen moment.'],
    ['Primary / standby', 'The server that accepts writes, and a copy that follows it.'],
    ['Streaming replication', 'Sending WAL from the primary to standbys continuously over the network.'],
    ['Synchronous replication', 'The primary waits for a standby to confirm before reporting commit.'],
    ['Replication slot', 'Makes the primary keep WAL until a standby or subscriber has received it.'],
    ['Logical replication', 'Replicating row changes of chosen tables using publications and subscriptions.'],
    ['Failover', 'Promoting a standby to primary after the primary fails.']
  ],
  diagramTitle: 'Backups, WAL archive and replicas working together',
  ascii: '                 writes\n  app  ------------------->  PRIMARY\n   |                          |   \\\n   | reads                    |    \\  WAL stream (streaming replication)\n   v                          |     v\n  STANDBY (hot, read-only) <--+    STANDBY in another zone\n                              |\n                              | archive_command / pgBackRest\n                              v\n                    +---------------------+\n                    | Backup repository   |\n                    |  base backups (daily|\n                    |  full / incremental)|\n                    |  + every WAL file   |\n                    +---------------------+\n                              |\n                              v\n            Restore + replay WAL to 10:41:59  (PITR)',
  diagramExplain: 'Replicas protect against server failure: if the primary dies, a standby takes over in seconds. The backup repository protects against everything replicas cannot fix, such as an accidental DELETE that replicates instantly: restore a base backup and replay WAL up to the moment before the mistake.',
  sections: [
    {
      h: '1. Backup strategies, RPO and RTO',
      t: 'Start every design with the business. Ask how much data loss is acceptable (RPO) and how long downtime is acceptable (RTO). A college attendance system might accept losing a day (RPO 24 hours) and a few hours of downtime. A payment system may need RPO close to zero and RTO of minutes. Stricter targets cost more money and effort.\n\nThere are three backup families. Logical backups (pg_dump) export SQL or data; they are flexible and portable but slow to restore for large databases. Physical backups copy the data directory; they restore quickly and, combined with archived WAL, allow point-in-time recovery. Replication keeps live copies; it gives fast failover but is not a backup, because mistakes replicate too.\n\nFollow the 3-2-1 rule: at least three copies of your data, on two different types of storage, with one copy off-site (another region or cloud account). Encrypt backups, restrict access to them, monitor that they succeed, and regularly restore them to prove they work.',
      table: [
        ['Need', 'Typical solution', 'RPO', 'RTO'],
        ['Small app, low risk', 'Nightly pg_dump to cloud storage', 'Up to 24 h', 'Hours'],
        ['Business app', 'Daily base backup + WAL archiving (pgBackRest)', 'Minutes', 'Under an hour'],
        ['Critical system', 'Streaming replicas + automatic failover + PITR backups', 'Seconds or zero (sync)', 'Seconds to minutes'],
        ['Region disaster', 'Cross-region replica and off-site backups', 'Seconds to minutes', 'Minutes to hours']
      ]
    },
    {
      h: '2. Logical backups: pg_dump, pg_dumpall and pg_restore',
      t: 'pg_dump backs up one database while it is in use, giving a consistent snapshot without blocking normal reads and writes. The plain format (-Fp) produces a SQL script you restore with psql. The custom format (-Fc) is compressed and flexible: pg_restore can restore all or part of it, in parallel (-j) and in any order. The directory format (-Fd) supports parallel dumps (-j). You can dump only some tables (-t), skip tables (-T), dump only the schema (-s) or only the data (-a).\n\npg_dump does not include roles and tablespaces, because they belong to the whole cluster. pg_dumpall --globals-only dumps them; keep it with your database dumps. pg_dumpall without options dumps every database as one SQL script.\n\nLogical backups are ideal for small and medium databases, for moving data between versions or platforms, for copying one database to a test environment, and as an extra safety copy. For a large database (hundreds of GB), restore can take many hours because indexes must be rebuilt, which may not meet your RTO.',
      code: '# compressed custom-format dump of one database\npg_dump -h localhost -U postgres -Fc -f shop_2026-03-14.dump shop\n\n# roles and tablespaces (cluster-wide)\npg_dumpall -h localhost -U postgres --globals-only -f globals.sql\n\n# restore into a new database with 4 parallel jobs\ncreatedb -U postgres shop_restored\npg_restore -h localhost -U postgres -d shop_restored -j 4 shop_2026-03-14.dump\n\n# restore a single table from the dump\npg_restore -U postgres -d shop_restored -t orders --clean shop_2026-03-14.dump',
      lang: 'bash'
    },
    {
      h: '3. Physical and incremental backups',
      t: 'A physical backup copies the files of the whole cluster. pg_basebackup takes one from a running server over a replication connection, consistently, with the WAL needed to make it valid (-X stream). It is the starting point (base backup) for point-in-time recovery and for creating replicas. Restoring is fast: copy the files back and start the server.\n\nPhysical backups are version-specific (a PostgreSQL 17 backup restores only on PostgreSQL 17) and include every database in the cluster; you cannot restore just one table directly.\n\nPostgreSQL 17 added built-in incremental backups: with summarize_wal = on, pg_basebackup --incremental=previous_manifest copies only blocks changed since the previous backup, and pg_combinebackup merges a full backup and its incrementals into a restorable copy. Tools such as pgBackRest have offered incremental and differential backups for years and remain the usual choice in production.',
      code: '# full physical backup, compressed tar, with WAL, progress shown\npg_basebackup -h db1 -U replicator -D /backups/base_2026-03-14 -Ft -z -X stream -P\n\n# PostgreSQL 17+: incremental backup based on the previous manifest\npg_basebackup -h db1 -U replicator -D /backups/incr_2026-03-15 \\\n  --incremental=/backups/base_2026-03-14/backup_manifest\npg_combinebackup /backups/base_2026-03-14 /backups/incr_2026-03-15 -o /restore/full',
      lang: 'bash'
    },
    {
      h: '4. WAL archiving and point-in-time recovery',
      t: 'Every change is written to the WAL in 16 MB segment files. If you keep a base backup plus every WAL segment since then, you can rebuild the database to any moment: this is point-in-time recovery (PITR). Turn on archiving with archive_mode = on and an archive_command (or archive_library) that copies each finished segment to safe storage; in practice a tool such as pgBackRest or WAL-G does this.\n\nTo recover, restore the base backup into an empty data directory, set restore_command (how to fetch archived WAL) and a recovery target such as recovery_target_time = \'2026-03-14 10:41:59+05:30\', create a recovery.signal file and start the server. PostgreSQL replays WAL up to that moment and then stops, ready for you to check and promote it.\n\nPITR is what saves you from human mistakes. If someone dropped a table at 10:42, you restore to 10:41:59 on a separate server, export the table, and load it back into production, or switch over completely if needed.',
      code: '# postgresql.conf on the primary\nwal_level = replica\narchive_mode = on\narchive_command = \'test ! -f /archive/%f && cp %p /archive/%f\'\n\n# recovering to just before a mistake (on a restore server)\n#   1. restore the base backup into the empty data directory\n#   2. in postgresql.conf:\nrestore_command = \'cp /archive/%f %p\'\nrecovery_target_time = \'2026-03-14 10:41:59+05:30\'\nrecovery_target_action = \'pause\'\n#   3. touch $PGDATA/recovery.signal and start the server\n#   4. check the data, then: SELECT pg_wal_replay_resume();  or promote',
      lang: 'bash'
    },
    {
      h: '5. Backup tools: pgBackRest, Barman and WAL-G',
      t: 'Writing your own backup scripts is risky. Dedicated tools handle the hard parts: parallel compression, full, differential and incremental backups, WAL archiving, retention policies, checksums and verification, encryption, cloud storage (S3, Azure Blob, Google Cloud Storage) and one-command restores including PITR.\n\npgBackRest is the most widely used: fast, reliable, with backup from standby, delta restore and strong verification. Barman (by EDB) manages backups of many servers from a central backup server and integrates with streaming. WAL-G is lightweight, cloud-native and popular in Kubernetes and container setups.\n\nWhichever you choose, schedule backups, keep enough history (for example two weekly full backups and all WAL in between), monitor every backup and archive failure, and automate regular restore tests.',
      code: '# pgBackRest essentials\npgbackrest --stanza=shop stanza-create\npgbackrest --stanza=shop --type=full backup\npgbackrest --stanza=shop --type=diff backup\npgbackrest --stanza=shop info\n\n# restore to a point in time\npgbackrest --stanza=shop --delta \\\n  --type=time --target="2026-03-14 10:41:59+05:30" restore',
      lang: 'bash'
    },
    {
      h: '6. Streaming replication: asynchronous and synchronous',
      t: 'Streaming replication keeps one or more standby servers as exact physical copies of the primary. The primary sends WAL records continuously; each standby replays them. With hot_standby = on (the default), standbys accept read-only queries, so you can send reports and read traffic to them.\n\nTo create a standby, take a base backup of the primary with pg_basebackup -R (which writes the connection settings and standby.signal), and start it. The primary needs wal_level = replica, enough max_wal_senders, a replication role and a pg_hba.conf line for replication connections. Monitor lag in pg_stat_replication on the primary (sent, write, flush and replay positions) and with pg_last_xact_replay_timestamp() on the standby.\n\nBy default replication is asynchronous: the primary commits without waiting, so a sudden primary failure can lose the last few transactions. With synchronous_standby_names set, commits wait until a standby confirms; synchronous_commit = remote_apply even waits until it is visible there. Synchronous replication gives RPO zero but adds network latency to every commit, and if the synchronous standby is down, commits wait; that is why setups such as ANY 1 (s1, s2) list several candidates.',
      code: '# on the new standby machine (empty data directory)\npg_basebackup -h primary.internal -U replicator -D /var/lib/postgresql/17/main -X stream -R -P\n# start PostgreSQL: it connects and starts streaming\n\n-- on the primary: who is replicating and how far behind?\nSELECT client_addr, state, sync_state,\n       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), replay_lsn)) AS replay_lag\nFROM pg_stat_replication;\n\n-- synchronous replication to any one of two standbys\nALTER SYSTEM SET synchronous_standby_names = \'ANY 1 (standby_a, standby_b)\';\nSELECT pg_reload_conf();'
    },
    {
      h: '7. Replication slots and failover slots',
      t: 'If a standby disconnects for a while, the primary may delete WAL files the standby still needs, and the standby can no longer catch up. A replication slot prevents this: the primary keeps all WAL until the slot\'s consumer confirms it has received it. Physical slots serve standbys; logical slots serve logical replication and change data capture.\n\nSlots have a serious risk: an abandoned slot (a standby that was decommissioned, or a CDC tool that stopped) makes the primary keep WAL forever until the disk fills and the database stops, and it also holds back VACUUM. Monitor pg_replication_slots (active, restart_lsn, wal_status) and set max_slot_wal_keep_size to cap how much WAL a slot can retain. Drop slots you no longer need with pg_drop_replication_slot.\n\nPostgreSQL 17 added failover slots: logical replication slots can be synchronised to a physical standby, so after a failover, logical subscribers and CDC tools can continue from the new primary without losing their position.',
      code: '-- create a physical slot for a standby\nSELECT pg_create_physical_replication_slot(\'standby_a\');\n\n-- check slots: inactive ones that keep lots of WAL are dangerous\nSELECT slot_name, slot_type, active, wal_status,\n       pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS retained_wal\nFROM pg_replication_slots;\n\nALTER SYSTEM SET max_slot_wal_keep_size = \'50GB\';\nSELECT pg_drop_replication_slot(\'old_reporting_slot\');'
    },
    {
      h: '8. Logical replication, decoding and CDC',
      t: 'Physical replication copies the whole cluster byte for byte and needs the same major version. Logical replication copies row-level changes (INSERT, UPDATE, DELETE, and TRUNCATE) for chosen tables, using a publication on the source and a subscription on the target. The target is a normal writable database and can run a different major version, have extra tables and indexes, or combine data from several sources.\n\nUses include near-zero-downtime major upgrades (replicate to a new version, then switch the application over), migrating to a new server or cloud, sending a subset of tables to an analytics database, and consolidating data. Tables need a primary key (or a replica identity) so updates and deletes can be matched. DDL changes and sequences are not replicated automatically, so apply schema changes on both sides.\n\nLogical decoding is the engine underneath: it turns WAL into a stream of changes. Change data capture (CDC) tools such as Debezium read that stream through a logical slot and publish changes to Kafka or other systems, which keeps search indexes, caches and data warehouses in sync with the database.',
      code: '-- on the source (wal_level = logical)\nCREATE PUBLICATION shop_pub FOR TABLE customers, orders, order_items;\n\n-- on the target (tables already created with the same structure)\nCREATE SUBSCRIPTION shop_sub\n    CONNECTION \'host=source.internal dbname=shop user=replicator password=***\'\n    PUBLICATION shop_pub;\n\n-- check progress\nSELECT subname, received_lsn, latest_end_time FROM pg_stat_subscription;'
    },
    {
      h: '9. Failover and switchover: Patroni and repmgr',
      t: 'When the primary fails, a standby must be promoted (pg_ctl promote or SELECT pg_promote()), the application must be redirected to it, and the old primary must never come back as a second primary (split-brain, where two servers accept writes and data diverges). Doing this by hand at 3 a.m. is slow and error-prone.\n\nPatroni automates it. Each PostgreSQL node runs a Patroni agent, and a distributed configuration store (etcd, Consul or ZooKeeper) holds a leader lock. If the leader stops renewing the lock, Patroni promotes the healthiest standby, reconfigures the others to follow it, and prevents the old leader from accepting writes. HAProxy or a virtual IP sends traffic to the current leader. repmgr is a simpler alternative for managing replicas and failover.\n\nA switchover is a planned role change, for example for maintenance on the primary: Patroni demotes the primary cleanly and promotes a standby with no data loss. After any failover, rebuild the old primary as a standby (pg_rewind can do this quickly instead of a full copy).',
      code: '# Patroni: see the cluster and perform a planned switchover\npatronictl -c /etc/patroni.yml list\npatronictl -c /etc/patroni.yml switchover --leader db1 --candidate db2\n\n# manual promotion of a standby (without Patroni)\nSELECT pg_promote();\n\n# bring the old primary back as a standby quickly\npg_rewind --target-pgdata=/var/lib/postgresql/17/main --source-server="host=db2 user=postgres"',
      lang: 'bash'
    },
    {
      h: '10. High-availability architectures and load balancing',
      t: 'A common production setup has three PostgreSQL nodes managed by Patroni across three availability zones: one primary and two standbys, one of them synchronous for zero data loss. A three-node etcd cluster provides the leader lock, and HAProxy or PgBouncer in front routes writes to the primary and reads to standbys. Backups with pgBackRest go to object storage in another region.\n\nRead scaling: send read-only traffic (reports, search pages) to standbys, but remember they can lag slightly behind the primary, so a user who just saved something may not see it immediately on a replica. Route reads that must be up to date to the primary. Write scaling needs sharding (Module 12), not more replicas.\n\nPlan for the whole path, not just the database: connection poolers, load balancers and DNS must also be redundant, and applications must retry connections after a failover, which typically takes 10 to 30 seconds.',
      table: [
        ['Component', 'Purpose', 'Example'],
        ['Primary + 2 standbys in 3 zones', 'Survive a server or zone failure', 'PostgreSQL 17 with streaming replication'],
        ['Consensus store', 'Leader election, avoid split-brain', 'etcd (3 nodes)'],
        ['HA manager', 'Automatic failover and switchover', 'Patroni'],
        ['Router / pooler', 'Send writes to primary, reads to replicas', 'HAProxy, PgBouncer'],
        ['Backups + WAL archive', 'Recover from mistakes and disasters', 'pgBackRest to S3 in another region']
      ]
    },
    {
      h: '11. Disaster recovery planning, drills and cloud HA',
      t: 'High availability handles a failed server; disaster recovery (DR) handles losing a whole site or region, ransomware, or corrupted data. A DR plan documents who decides to fail over, the exact steps, where backups and replicas live, how to redirect traffic, and how to come back. Keep it in a runbook that someone who is not the usual DBA can follow.\n\nTest it. Restore a backup to a fresh server every week automatically and run checks on the result (row counts, a test query, pg_amcheck for corruption). Run failover drills every quarter: promote a standby in staging, measure the RTO and RPO you actually achieve, and fix what slowed you down. Many companies discover during their first real disaster that backups were incomplete or the restore takes ten times longer than expected.\n\nManaged cloud services (Amazon RDS and Aurora, Google Cloud SQL and AlloyDB, Azure Database for PostgreSQL, Supabase, Neon) provide automated backups, PITR, multi-zone standbys and cross-region replicas with a few clicks. You still own the RPO and RTO decisions, the restore tests and the application\'s reconnection behaviour.',
      b: [
        'Write a runbook with clear roles, steps and contact details.',
        'Automate a restore test at least weekly and verify the restored data.',
        'Run failover drills quarterly and record the real RTO and RPO.',
        'Keep at least one backup copy in another region or account (ransomware protection).',
        'Make applications retry connections and queries after a failover.'
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 14: back up, break and restore (on your own PostgreSQL)',
    steps: [
      ['Create a practice database and take a custom-format dump.', 'createdb -U postgres shoplab\npsql -U postgres -d shoplab -c "CREATE TABLE orders (id INT PRIMARY KEY, amount NUMERIC); INSERT INTO orders SELECT g, g * 10 FROM generate_series(1, 1000) g;"\npg_dump -U postgres -Fc -f shoplab.dump shoplab', 'The custom format allows selective and parallel restore.'],
      ['Simulate a disaster.', 'psql -U postgres -d shoplab -c "DELETE FROM orders;"\npsql -U postgres -d shoplab -c "SELECT count(*) FROM orders;"', 'All rows are gone.'],
      ['Restore into a new database and copy the data back.', 'createdb -U postgres shoplab_restore\npg_restore -U postgres -d shoplab_restore shoplab.dump\npsql -U postgres -d shoplab_restore -c "SELECT count(*) FROM orders;"', 'Restoring to a separate database first lets you check before touching production.'],
      ['Restore just one table into the damaged database.', 'pg_restore -U postgres -d shoplab --data-only -t orders shoplab.dump\npsql -U postgres -d shoplab -c "SELECT count(*) FROM orders;"', 'The 1000 rows are back.'],
      ['Take a physical base backup.', 'pg_basebackup -U postgres -D ./basebackup -Ft -z -X stream -P', 'This is the starting point for PITR and replicas (needs a replication-allowed pg_hba.conf line).'],
      ['Check replication and archiving status views.', 'psql -U postgres -c "SELECT * FROM pg_stat_archiver;"\npsql -U postgres -c "SELECT * FROM pg_replication_slots;"', 'pg_stat_archiver shows archived and failed WAL counts once archiving is enabled.']
    ]
  },
  examples: [
    {
      title: 'Measuring replication lag in time on a standby',
      code: 'SELECT now() - pg_last_xact_replay_timestamp() AS replay_delay,\n       pg_is_in_recovery() AS is_standby;',
      explanation: 'Run on a standby: it shows how long ago the last replayed transaction was committed on the primary. Alert if it grows beyond your RPO.'
    },
    {
      title: 'A nightly logical backup script with retention',
      lang: 'bash',
      code: '#!/usr/bin/env bash\nset -euo pipefail\nSTAMP=$(date +%F)\nDIR=/backups/pg\npg_dump -h localhost -U backup_user -Fc -f "$DIR/shop_$STAMP.dump" shop\npg_dumpall -h localhost -U backup_user --globals-only -f "$DIR/globals_$STAMP.sql"\npg_restore --list "$DIR/shop_$STAMP.dump" > /dev/null   # quick integrity check\nfind "$DIR" -name \'*.dump\' -mtime +14 -delete            # keep 14 days\naws s3 cp "$DIR/shop_$STAMP.dump" s3://company-db-backups/shop/',
      explanation: 'A simple, honest backup job: dump, check that the file is readable, keep two weeks locally and copy off-site. Real systems add encryption, alerts on failure and restore tests.'
    }
  ],
  best: [
    'Decide RPO and RTO with the business first, then choose tools that meet them.',
    'Combine physical backups with continuous WAL archiving for point-in-time recovery.',
    'Use a proven tool (pgBackRest, Barman, WAL-G) instead of home-made scripts.',
    'Keep off-site, encrypted copies and follow the 3-2-1 rule.',
    'Monitor replication lag, archive failures and replication slots with alerts.',
    'Test restores automatically and run failover drills regularly.'
  ],
  mistakes: [
    'Treating a replica as a backup; a DELETE replicates to it instantly.',
    'Never testing restores and discovering broken backups during a real disaster.',
    'Forgetting pg_dumpall --globals-only, so restored databases have no roles.',
    'Leaving an unused replication slot that fills the primary\'s disk with WAL.',
    'Using synchronous replication with a single standby and freezing commits when it goes down.',
    'Failing over manually without fencing the old primary, causing split-brain.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. A hospital system needs RPO under 1 minute and RTO under 15 minutes. Design the backup and replication setup.\n2. Write the commands to dump only the schema of database lms and restore it into a new database.\n3. Someone ran DROP TABLE payments at 14:05. Describe exactly how you recover it with PITR.\n4. Explain the difference between physical and logical replication, with one use case for each.\n5. List five items you would put in a disaster recovery runbook.'
  },
  mini: {
    title: 'Mini project: a tested backup and replica setup',
    objective: 'Build and prove a small but real recovery system.',
    requirements: [
      'Two PostgreSQL instances (Docker is fine): a primary and a streaming standby with a replication slot.',
      'WAL archiving and a base backup, with a documented PITR restore to a chosen time.',
      'A logical replication publication of two tables to a third instance.',
      'A failover drill: stop the primary, promote the standby, measure the time and data loss.'
    ],
    deliverable: 'docker-compose.yml, configuration files, scripts and a drill report with measured RTO and RPO.'
  },
  takeaways: [
    'RPO and RTO drive every backup and HA decision.',
    'pg_dump/pg_restore give flexible logical backups; pg_basebackup plus WAL archiving give fast restores and PITR.',
    'Streaming replication keeps hot standbys; synchronous mode trades latency for zero data loss.',
    'Replication slots and logical replication are powerful but must be monitored.',
    'Patroni-based HA, off-site backups and regular drills make recovery reliable.'
  ],
  quickRef: [
    'pg_dump -Fc -f db.dump db · pg_restore -d newdb -j 4 db.dump · pg_dumpall --globals-only',
    'pg_basebackup -D dir -X stream -R -P',
    'archive_mode = on · restore_command · recovery_target_time · recovery.signal',
    'pg_stat_replication · pg_replication_slots · max_slot_wal_keep_size',
    'CREATE PUBLICATION p FOR TABLE ...; CREATE SUBSCRIPTION s CONNECTION ... PUBLICATION p;'
  ],
  refs: [
    ['Backup and restore', 'https://www.postgresql.org/docs/current/backup.html'],
    ['Continuous archiving and PITR', 'https://www.postgresql.org/docs/current/continuous-archiving.html'],
    ['High availability and replication', 'https://www.postgresql.org/docs/current/high-availability.html'],
    ['Logical replication', 'https://www.postgresql.org/docs/current/logical-replication.html'],
    ['pgBackRest user guide', 'https://pgbackrest.org/user-guide.html']
  ],
  quiz: [
    ['What does RPO measure?', ['Maximum downtime', 'Maximum acceptable data loss', 'Backup file size', 'Replication speed'], 1, 'Recovery Point Objective: how much recent data you can afford to lose.'],
    ['Why is a streaming replica not a backup?', ['It is too slow', 'Mistakes such as DELETE replicate to it immediately', 'It cannot be read', 'It uses a different version'], 1, 'Replication copies every change, good or bad. You still need backups for PITR.'],
    ['What do you need for point-in-time recovery?', ['Only pg_dump files', 'A base backup plus all archived WAL since it', 'Only a replica', 'VACUUM FULL'], 1, 'PITR replays archived WAL on top of a base backup up to the chosen time.'],
    ['What is the danger of an inactive replication slot?', ['None', 'The primary keeps WAL forever and can fill its disk', 'It deletes tables', 'It stops logins'], 1, 'Slots retain WAL until consumed; cap it with max_slot_wal_keep_size and monitor slots.'],
    ['Which tool commonly automates failover with a leader lock in etcd?', ['pgBadger', 'Patroni', 'pg_dump', 'PgBouncer'], 1, 'Patroni uses a distributed configuration store for leader election.']
  ],

  skills: ['Design backup strategies', 'Restore and perform PITR', 'Build replication', 'Plan HA and DR'],
  prereq: ['Module 11: WAL and transactions', 'Module 12: administration'],
  analogy: 'Replication is like a co-pilot who copies every action of the pilot in real time and can take over instantly if the pilot faints. Backups are like the flight recorder kept in a safe place: if the plane takes a wrong turn that the co-pilot also copied, the recorder lets you go back to exactly where things were fine.',
  why: 'Losing data can end a company. Every serious employer expects database engineers and DBAs to design, run and test backups, replication and failover. Interviews for DBA, SRE and senior backend roles regularly cover RPO/RTO, PITR, streaming versus logical replication and failover tools.',
  workflow: {
    title: 'Recovering from an accidental DROP TABLE',
    nodes: [
      ['detect', 'Detect', 'Notice the mistake', 'Errors, alerts, user report', 'Exact time of the mistake', 'Find the time from logs (log_statement = ddl helps).'],
      ['protect', 'Protect', 'Stop further damage', 'Block the bad job or user', 'Stable situation', 'Do not overwrite anything you may still need.'],
      ['restore', 'Restore', 'Base backup to a new server', 'pgBackRest restore', 'Recovering instance', 'Never restore over production directly.'],
      ['replay', 'Replay WAL', 'Stop just before the mistake', 'recovery_target_time', 'Database as of 10:41:59', 'Pause at the target and check the data.'],
      ['copy', 'Copy back', 'Move the lost data', 'pg_dump -t / COPY', 'Table restored in production', 'Or switch the application to the recovered server.'],
      ['learn', 'Learn', 'Post-incident review', 'Timeline', 'Prevention steps', 'Tighten privileges, add safeguards, update the runbook.']
    ],
    explanation: 'Detect, protect, restore, replay to just before the mistake, copy the data back and learn. Practising this before a real incident is what makes it fast.'
  },
  caseStudy: {
    title: 'Ransomware and the backup that saved the company',
    problem: 'Attackers gained access to an e-commerce company\'s servers and encrypted the database disks and the local backup folder.',
    data: 'The company had daily pgBackRest backups with continuous WAL archiving to object storage in a separate cloud account with object lock (backups could not be deleted for 30 days).',
    steps: ['The team isolated the infected servers and built new ones from clean images.', 'They restored the latest full backup from the separate account with pgBackRest.', 'They replayed WAL up to two minutes before the attack began.', 'They rotated every password and key, and added MFA and tighter network rules.'],
    result: 'The store was back online in four hours with less than two minutes of data lost, and no ransom was paid.',
    limitations: 'Without the off-site, immutable copy, both the database and its backups would have been lost.'
  },
  exercises: [
    { title: 'Name the objective', objective: 'Tell RPO from RTO.', problem: '"We must be back online within 30 minutes." Which objective is this?', options: ['RPO', 'RTO', 'SLA only', 'PITR'], answer: 1, hints: ['It is about time to recover service.'], solution: ['Recovery Time Objective.'], explanation: 'RPO is about how much data you may lose.' },
    { title: 'WAL segment size', objective: 'Know WAL basics.', problem: 'What is the default size of one WAL segment file in megabytes?', answer: 16, hints: ['A power of two between 8 and 32.'], solution: ['16 MB by default.'], explanation: 'Archiving copies each completed 16 MB segment.' },
    { title: 'Global objects', type: 'Short answer', objective: 'Remember what pg_dump misses.', problem: 'Which pg_dumpall option dumps only roles and tablespaces? (write it with the two dashes)', accept: ['--globals-only', '-g'], hints: ['It dumps the "global" objects only.'], solution: ['--globals-only (or -g)'], explanation: 'pg_dump of a single database never includes roles.' },
    { title: 'Synchronous trade-off', objective: 'Understand sync replication.', problem: 'What is the main cost of synchronous replication?', options: ['More disk space on the standby', 'Every commit waits for a standby, adding latency', 'Standbys cannot be read', 'It disables WAL archiving'], answer: 1, hints: ['The primary must wait for confirmation.'], solution: ['Commit latency increases by the network round trip.'], explanation: 'It buys zero data loss on primary failure.' }
  ],
  checks: [
    ['Which format of pg_dump allows parallel and selective restore with pg_restore?', ['Plain SQL (-Fp)', 'Custom (-Fc) or directory (-Fd)', 'CSV', 'JSON'], 1, 'Custom and directory formats are read by pg_restore, which can restore in parallel and pick objects.'],
    ['What does logical replication copy?', ['Data files byte by byte', 'Row changes of selected tables', 'Only DDL', 'Configuration files'], 1, 'Publications send INSERT, UPDATE, DELETE and TRUNCATE changes for chosen tables.'],
    ['What is split-brain?', ['A slow replica', 'Two servers both accepting writes after a bad failover', 'A corrupted index', 'A full disk'], 1, 'HA managers use leader locks and fencing to prevent it.']
  ],
  cheat: ['RPO = data loss · RTO = downtime · 3-2-1 rule', 'pg_dump -Fc / pg_restore -j · pg_dumpall -g', 'pg_basebackup + WAL archive = PITR', 'Streaming (async/sync) · slots (monitor!) · logical pub/sub', 'Patroni + etcd + HAProxy · restore tests · DR drills'],
  next: 'Module 15 brings everything together with eight real projects, production case studies, Docker and Kubernetes, CI/CD migrations, managed cloud services, tuning case studies, career paths and a complete interview question bank.'
};
