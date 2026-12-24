export default {
  n: 13,
  title: 'Security and User Management',
  description: 'Roles, users, groups and inheritance, GRANT, REVOKE and default privileges, schema privileges and the public schema, authentication with pg_hba.conf and SCRAM, SSL/TLS for secure connections, row-level security policies for multi-tenant apps, column privileges and SECURITY DEFINER functions, pgcrypto and encryption at rest, auditing with logs and pgAudit, SQL injection defence, and hardening and compliance.',
  intro: 'Databases hold the most valuable data a company has: customer details, payments, medical records, passwords. A single weak point, such as an application using the superuser account, a database open to the internet with a simple password, or a query built by joining strings, can leak everything. Security is not an extra feature; it is part of every design decision.\n\nPostgreSQL has a strong security model. Every connection is authenticated, every object has an owner and permissions, connections can be encrypted, and row-level security can make sure each customer sees only their own rows, enforced by the database itself.\n\nIn this module you will design roles following the principle of least privilege, grant exactly the rights each user needs, configure authentication and TLS, build row-level security for a multi-tenant app, protect sensitive columns, audit access and write code that is immune to SQL injection.',
  objectives: [
    'Create login roles and group roles, and use role inheritance.',
    'Grant and revoke privileges on databases, schemas, tables and sequences, and set default privileges.',
    'Lock down the public schema and organise access by schema.',
    'Configure pg_hba.conf with SCRAM authentication and require SSL/TLS.',
    'Write row-level security policies and safe SECURITY DEFINER functions.',
    'Use pgcrypto, audit access, prevent SQL injection and apply a hardening checklist.'
  ],
  terms: [
    ['Role', 'An identity in PostgreSQL; with LOGIN it is a user, without LOGIN it acts as a group.'],
    ['Superuser', 'A role that bypasses all permission checks; use only for administration.'],
    ['Privilege', 'A permission such as SELECT, INSERT, UPDATE, DELETE, USAGE or CREATE.'],
    ['GRANT / REVOKE', 'Commands that give or remove privileges.'],
    ['Default privileges', 'Privileges automatically applied to objects created in the future.'],
    ['Least privilege', 'Giving each user only the rights they need and nothing more.'],
    ['SCRAM-SHA-256', 'A secure password authentication method that never sends the password itself.'],
    ['SSL/TLS', 'Encryption of the network connection between client and server.'],
    ['Row-level security (RLS)', 'Policies that filter which rows each user can see or change.'],
    ['SECURITY DEFINER', 'A function that runs with its owner\'s privileges.'],
    ['pgcrypto', 'An extension with hashing and encryption functions.'],
    ['SQL injection', 'An attack where user input changes the meaning of a SQL statement.']
  ],
  diagramTitle: 'Defence in depth for a PostgreSQL database',
  ascii: '  Internet\n     |\n  [Firewall / security group]  -> only app servers may reach port 5432\n     |\n  [pg_hba.conf]                -> which user, from which address, which method\n     |\n  [SCRAM password + TLS]       -> proves identity, encrypts traffic\n     |\n  [Role privileges]            -> GRANT SELECT ON orders TO app_read\n     |\n  [Row-level security]         -> tenant 7 sees only tenant 7 rows\n     |\n  [Column privileges / views]  -> no access to salary or card columns\n     |\n  [Encryption + auditing]      -> pgcrypto, disk encryption, pgAudit logs',
  diagramExplain: 'Security works in layers. Even if one layer fails, for example a password leaks, the next layers (network rules, limited privileges, row-level security, auditing) limit the damage.',
  sections: [
    {
      h: '1. Roles, users, groups and inheritance',
      t: 'In PostgreSQL, users and groups are both roles. A role with the LOGIN attribute can connect and is what we call a user. A role without LOGIN is used as a group: you grant privileges to the group, then make users members of it. CREATE USER is just CREATE ROLE ... LOGIN.\n\nGroup membership is granted with GRANT group_role TO user_role. By default members inherit the group\'s privileges automatically. A member can also switch to the group role with SET ROLE. Role attributes control special powers: SUPERUSER, CREATEDB, CREATEROLE, REPLICATION, BYPASSRLS. Give these only to the few people who truly need them.\n\nA good role design has a small number of group roles that describe jobs, such as app_readwrite, app_readonly, reporting and dba, and individual login roles for each application and each person, which are members of the right groups. When someone leaves, you drop or disable one login role; nothing else changes.',
      code: '-- group roles (no LOGIN)\nCREATE ROLE app_readonly NOLOGIN;\nCREATE ROLE app_readwrite NOLOGIN;\n\n-- login roles\nCREATE ROLE shop_api LOGIN PASSWORD \'use-a-long-random-secret\' CONNECTION LIMIT 50;\nCREATE ROLE asha_analyst LOGIN PASSWORD \'another-long-secret\' VALID UNTIL \'2027-03-31\';\n\nGRANT app_readwrite TO shop_api;\nGRANT app_readonly TO asha_analyst;\n\n\\du'
    },
    {
      h: '2. GRANT, REVOKE and default privileges',
      t: 'Privileges are granted on objects. On a database: CONNECT, CREATE, TEMPORARY. On a schema: USAGE (may look inside) and CREATE (may create objects). On tables: SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER. On sequences: USAGE, SELECT, UPDATE (needed for identity and serial inserts in older setups). On functions: EXECUTE. GRANT ... ON ALL TABLES IN SCHEMA s TO role covers existing tables in one command.\n\nThe catch: GRANT ON ALL TABLES affects only tables that exist now. Tables created tomorrow get no privileges for your groups. ALTER DEFAULT PRIVILEGES fixes this: it sets the privileges for objects that a given role will create in the future.\n\nREVOKE removes privileges. Every object has an owner who can do anything with it and grant rights to others. Keep ownership with a dedicated owner role (for example app_owner) used only by migrations, not by the running application, so the app cannot drop or alter tables.',
      code: 'GRANT CONNECT ON DATABASE shop TO app_readonly, app_readwrite;\nGRANT USAGE ON SCHEMA sales TO app_readonly, app_readwrite;\n\nGRANT SELECT ON ALL TABLES IN SCHEMA sales TO app_readonly;\nGRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA sales TO app_readwrite;\nGRANT USAGE ON ALL SEQUENCES IN SCHEMA sales TO app_readwrite;\n\n-- future tables created by app_owner get the same rights automatically\nALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA sales\n    GRANT SELECT ON TABLES TO app_readonly;\nALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA sales\n    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_readwrite;\n\nREVOKE DELETE ON sales.payments FROM app_readwrite;'
    },
    {
      h: '3. Schema privileges and the public schema',
      t: 'Before PostgreSQL 15, every role could create objects in the public schema of any database it could connect to. An attacker with a low-privilege login could create a function or table named like a common one and trick other users through the search_path. PostgreSQL 15 changed the default: ordinary users can no longer CREATE in public, and the schema is owned by the database owner.\n\nOn older versions, and as a good habit everywhere, run REVOKE CREATE ON SCHEMA public FROM PUBLIC (PUBLIC means every role) and REVOKE ALL ON DATABASE ... FROM PUBLIC for sensitive databases. Organise application objects into named schemas (sales, hr, audit) and grant USAGE only to roles that need them.\n\nAlso set a fixed search_path for application roles (ALTER ROLE shop_api SET search_path = sales, pg_catalog) so they always resolve names to the intended schema.',
      code: 'REVOKE CREATE ON SCHEMA public FROM PUBLIC;\nREVOKE ALL ON DATABASE shop FROM PUBLIC;\n\nCREATE SCHEMA sales AUTHORIZATION app_owner;\nCREATE SCHEMA hr    AUTHORIZATION app_owner;\nGRANT USAGE ON SCHEMA sales TO app_readwrite;   -- but not hr\n\nALTER ROLE shop_api SET search_path = sales, pg_catalog;'
    },
    {
      h: '4. Authentication and pg_hba.conf',
      t: 'pg_hba.conf decides who may connect. Each line has a type (local for Unix sockets, host for TCP, hostssl for TCP with TLS only, hostnossl), a database, a user (or +group), a client address and a method. PostgreSQL checks lines from top to bottom and uses the first match; if no line matches, the connection is refused.\n\nThe method scram-sha-256 is the secure password method and the default for new installations; set password_encryption = scram-sha-256 so passwords are stored as SCRAM verifiers. md5 is legacy and weaker. peer checks the operating-system user on local connections. cert authenticates with client certificates. ldap, radius and gss connect to corporate identity systems. trust allows anyone and should never be used outside a private development laptop. reject explicitly blocks a match.\n\nWrite narrow rules: specific databases, specific roles or groups, and specific addresses (an app server\'s IP or a private subnet), not 0.0.0.0/0. After editing, reload and check pg_hba_file_rules for errors.',
      code: '# TYPE   DATABASE  USER            ADDRESS          METHOD\nlocal    all       postgres                         peer\nhostssl  shop      +app_readwrite  10.0.1.0/24      scram-sha-256\nhostssl  shop      asha_analyst    10.0.2.15/32     scram-sha-256\nhost     all       all             0.0.0.0/0        reject\n\n-- in psql, after editing\nSELECT pg_reload_conf();\nSELECT line_number, type, database, user_name, address, auth_method, error\nFROM pg_hba_file_rules;'
    },
    {
      h: '5. SSL/TLS and secure transport',
      t: 'Without TLS, passwords (for weak methods) and all query results travel across the network in plain text, readable by anyone on the path. Enable TLS on the server with ssl = on and a certificate and key (ssl_cert_file, ssl_key_file). Use hostssl lines in pg_hba.conf so that remote connections without TLS are refused.\n\nClients choose how strictly to check the server with sslmode. require encrypts but does not verify the server\'s identity; verify-ca checks that the certificate is signed by a trusted authority; verify-full also checks that the host name matches, which protects against man-in-the-middle attacks. Use verify-full in production connection strings.\n\nManaged cloud databases provide certificates and usually require TLS by default. You can confirm a session is encrypted with the pg_stat_ssl view. For the strongest identity checks, combine TLS with client certificates (cert authentication).',
      code: '# postgresql.conf\nssl = on\nssl_cert_file = \'server.crt\'\nssl_key_file  = \'server.key\'\nssl_min_protocol_version = \'TLSv1.2\'\n\n# client connection string\npostgresql://shop_api@db.internal:5432/shop?sslmode=verify-full&sslrootcert=root.crt\n\n-- is my session encrypted?\nSELECT pid, ssl, version, cipher FROM pg_stat_ssl WHERE pid = pg_backend_pid();'
    },
    {
      h: '6. Row-level security (RLS)',
      t: 'Normal privileges work on whole tables. Row-level security adds rules about which rows a role may see or change. After ALTER TABLE ... ENABLE ROW LEVEL SECURITY, a role without BYPASSRLS sees no rows until a policy allows them. CREATE POLICY defines a USING expression (which existing rows are visible for SELECT, UPDATE and DELETE) and a WITH CHECK expression (which new or changed rows are allowed).\n\nRLS is ideal for multi-tenant SaaS with shared tables: each request sets the current tenant, for example SET app.tenant_id = \'7\' (or set_config inside a transaction), and a policy USING (tenant_id = current_setting(\'app.tenant_id\')::int) guarantees that even a buggy query cannot read another tenant\'s data. It is also used for "employees see only their own records" and "doctors see only their patients".\n\nTable owners and superusers bypass RLS by default; use FORCE ROW LEVEL SECURITY to apply policies to the owner too, and make sure the application does not connect as the owner. Index the columns used in policies, because the policy condition is added to every query.',
      code: 'CREATE TABLE invoices (\n    invoice_id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    tenant_id  INT NOT NULL,\n    amount     NUMERIC(12,2) NOT NULL\n);\nCREATE INDEX invoices_tenant_idx ON invoices (tenant_id);\n\nALTER TABLE invoices ENABLE ROW LEVEL SECURITY;\nALTER TABLE invoices FORCE ROW LEVEL SECURITY;\n\nCREATE POLICY tenant_isolation ON invoices\n    USING (tenant_id = current_setting(\'app.tenant_id\')::int)\n    WITH CHECK (tenant_id = current_setting(\'app.tenant_id\')::int);\n\nGRANT SELECT, INSERT, UPDATE ON invoices TO app_readwrite;\n\n-- inside each request\nBEGIN;\nSELECT set_config(\'app.tenant_id\', \'7\', true);   -- true = only for this transaction\nSELECT * FROM invoices;                          -- only tenant 7 rows\nCOMMIT;'
    },
    {
      h: '7. Column privileges and SECURITY DEFINER functions',
      t: 'Privileges can be granted on individual columns: GRANT SELECT (emp_id, first_name, dept_id) ON employees TO hr_viewer lets hr_viewer read those columns but not salary. A query that asks for salary, or SELECT *, fails with "permission denied". Views (Module 09) offer another way to expose only safe columns.\n\nSometimes users must do something they have no direct right to, for example change their own password hash or read a summary of salaries without seeing individual salaries. A SECURITY DEFINER function runs with its owner\'s privileges, so you can grant EXECUTE on the function while keeping the table locked.\n\nSECURITY DEFINER functions are powerful and must be written carefully. Always set a fixed search_path in the function (SET search_path = pg_catalog, hr), so callers cannot plant their own objects; validate inputs; and REVOKE EXECUTE FROM PUBLIC before granting it to specific roles, because functions are executable by everyone by default.',
      code: 'REVOKE ALL ON hr.employees FROM hr_viewer;\nGRANT SELECT (emp_id, first_name, last_name, dept_id) ON hr.employees TO hr_viewer;\n\nCREATE FUNCTION hr.dept_salary_total(p_dept INT) RETURNS NUMERIC\nLANGUAGE sql STABLE SECURITY DEFINER\nSET search_path = pg_catalog, hr\nAS $$ SELECT sum(salary) FROM hr.employees WHERE dept_id = p_dept $$;\n\nREVOKE EXECUTE ON FUNCTION hr.dept_salary_total(INT) FROM PUBLIC;\nGRANT EXECUTE ON FUNCTION hr.dept_salary_total(INT) TO hr_viewer;'
    },
    {
      h: '8. pgcrypto and encryption at rest',
      t: 'Never store user passwords in plain text, and never encrypt them reversibly. Store a slow, salted hash. pgcrypto provides crypt(password, gen_salt(\'bf\')) for bcrypt hashing and checking (crypt(input, stored_hash) = stored_hash). Many applications hash passwords in application code instead, with bcrypt or Argon2, which is equally good. pgcrypto also offers digest() for SHA-256 hashes and pgp_sym_encrypt() / pgp_sym_decrypt() to encrypt individual sensitive values such as Aadhaar or PAN numbers.\n\nColumn encryption protects data even from people who can read the table, but the key must be kept outside the database (passed by the application or a key management service); a key stored next to the data protects nothing. Encrypted columns cannot be searched or indexed normally.\n\nEncryption at rest protects disks and backups if they are stolen: use encrypted file systems or volumes (LUKS, BitLocker, cloud disk encryption), and encrypt backup files. Managed cloud databases encrypt storage by default. Combine encryption at rest with TLS in transit and strict privileges.',
      code: 'CREATE EXTENSION IF NOT EXISTS pgcrypto;\n\nCREATE TABLE app_users (\n    user_id  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,\n    email    TEXT UNIQUE NOT NULL,\n    pw_hash  TEXT NOT NULL,\n    pan_enc  BYTEA\n);\n\nINSERT INTO app_users (email, pw_hash, pan_enc)\nVALUES (\'asha@example.com\', crypt(\'S3cure!Pass\', gen_salt(\'bf\', 12)),\n        pgp_sym_encrypt(\'ABCDE1234F\', current_setting(\'app.pii_key\')));\n\n-- login check: returns true only for the right password\nSELECT pw_hash = crypt(\'S3cure!Pass\', pw_hash) AS ok\nFROM app_users WHERE email = \'asha@example.com\';'
    },
    {
      h: '9. Security auditing and logging',
      t: 'You need to know who connected, who changed what, and who tried and failed. PostgreSQL\'s logs can record connections and disconnections (log_connections, log_disconnections), failed logins (shown as authentication errors), DDL (log_statement = ddl) and slow or all statements. Logging every statement is usually too heavy; log DDL and use more targeted auditing for sensitive tables.\n\nThe pgAudit extension produces structured audit logs: session auditing logs classes of statements (READ, WRITE, DDL, ROLE), and object auditing logs access to specific tables, such as every SELECT on payments. Many compliance standards (PCI DSS for card data, banking regulations, healthcare rules) expect this kind of trail.\n\nShip logs to a central, append-only system that database administrators cannot quietly edit, review them regularly, and alert on suspicious events: many failed logins, new superusers, access outside business hours or bulk exports. Trigger-based audit tables from Module 10 complement logs with full before-and-after values.',
      code: '# postgresql.conf\nlog_connections = on\nlog_disconnections = on\nlog_statement = \'ddl\'\nshared_preload_libraries = \'pgaudit\'\npgaudit.log = \'ddl, role\'\n\n-- audit every read and write on the payments table\nCREATE ROLE auditor NOLOGIN;\nALTER SYSTEM SET pgaudit.role = \'auditor\';\nGRANT SELECT, INSERT, UPDATE, DELETE ON sales.payments TO auditor;'
    },
    {
      h: '10. SQL injection defence',
      t: 'SQL injection is still one of the most common and damaging attacks. It happens when an application builds SQL by joining strings with user input: "SELECT * FROM users WHERE email = \'" + input + "\'". An attacker types \' OR \'1\'=\'1 and the query returns every user, or types \'; DROP TABLE users; -- and causes damage.\n\nThe fix is simple and absolute: always use parameterised queries (prepared statements), where the SQL text and the values travel separately and the value can never become SQL. Every driver supports it: $1 placeholders in node-postgres, %s with a parameter tuple in psycopg, ? in JDBC PreparedStatement. ORMs use parameters automatically, but raw SQL inside ORMs must still use them.\n\nInside PL/pgSQL, dynamic SQL with EXECUTE must use format() with %I for identifiers and %L for literals, or EXECUTE ... USING for values. Also apply least privilege, so even a successful injection through the app role cannot drop tables or read other schemas.',
      code: '-- UNSAFE (application builds the string):\n--   "SELECT * FROM users WHERE email = \'" + userInput + "\'"\n\n-- SAFE: parameterised query (node-postgres)\n--   await pool.query(\'SELECT * FROM users WHERE email = $1\', [userInput]);\n\n-- SAFE dynamic SQL inside PL/pgSQL\nCREATE FUNCTION count_rows(p_table TEXT, p_status TEXT) RETURNS BIGINT\nLANGUAGE plpgsql AS $$\nDECLARE n BIGINT;\nBEGIN\n    EXECUTE format(\'SELECT count(*) FROM %I WHERE status = $1\', p_table)\n    INTO n USING p_status;\n    RETURN n;\nEND $$;'
    },
    {
      h: '11. Hardening and compliance checklist',
      t: 'A hardened PostgreSQL server follows a short list of rules. Keep the server patched with the latest minor release. Never expose port 5432 to the internet; allow only application servers and bastion hosts through firewalls or security groups. Use scram-sha-256 and TLS (hostssl, verify-full). Give applications their own non-owner, non-superuser roles with only the privileges they need, and set statement and idle timeouts on them.\n\nRemove PUBLIC privileges you do not need, revoke CREATE on public, restrict who can create extensions, and review superusers and roles with BYPASSRLS regularly. Protect backups as carefully as the database: encrypt them and restrict who can read them. Enable auditing for sensitive data, and keep secrets in a secrets manager, not in code or config files committed to Git.\n\nCompliance frameworks such as PCI DSS, ISO 27001, SOC 2 and India\'s Digital Personal Data Protection Act expect documented access control, encryption, auditing and data retention. Good PostgreSQL security practice covers most technical requirements; document what you do and review it at least twice a year.',
      table: [
        ['Area', 'Rule'],
        ['Network', 'No public port 5432; firewall to app servers only'],
        ['Authentication', 'scram-sha-256, hostssl, no trust, strong unique passwords'],
        ['Encryption', 'TLS verify-full in transit; encrypted disks and backups at rest'],
        ['Privileges', 'Least privilege, group roles, no app superuser, default privileges'],
        ['Data', 'RLS for tenants, column privileges for sensitive fields, hashed passwords'],
        ['Monitoring', 'Connection and DDL logs, pgAudit for sensitive tables, alerts'],
        ['Maintenance', 'Patch minor releases, review roles and grants regularly']
      ]
    }
  ],
  lab: {
    title: 'Hands-on Lab 13: secure a small shop database (on your own PostgreSQL)',
    steps: [
      ['Create the owner, group and login roles.', 'CREATE ROLE app_owner NOLOGIN;\nCREATE ROLE app_rw NOLOGIN;\nCREATE ROLE app_ro NOLOGIN;\nCREATE ROLE shop_api LOGIN PASSWORD \'change-me-long-secret\' IN ROLE app_rw;\nCREATE ROLE report_user LOGIN PASSWORD \'another-long-secret\' IN ROLE app_ro;', 'IN ROLE adds membership at creation time.'],
      ['Create a schema owned by app_owner and grant access.', 'CREATE SCHEMA shop AUTHORIZATION app_owner;\nGRANT USAGE ON SCHEMA shop TO app_rw, app_ro;\nALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA shop GRANT SELECT ON TABLES TO app_ro;\nALTER DEFAULT PRIVILEGES FOR ROLE app_owner IN SCHEMA shop GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_rw;', 'Future tables get the right privileges automatically.'],
      ['Create a table as the owner and test privileges.', 'SET ROLE app_owner;\nCREATE TABLE shop.orders (id INT PRIMARY KEY, tenant_id INT NOT NULL, amount NUMERIC);\nRESET ROLE;\nSET ROLE report_user;\nSELECT * FROM shop.orders;          -- works\nDELETE FROM shop.orders;            -- permission denied\nRESET ROLE;', 'report_user can read but not change data.'],
      ['Add row-level security for tenants.', 'ALTER TABLE shop.orders ENABLE ROW LEVEL SECURITY;\nCREATE POLICY by_tenant ON shop.orders USING (tenant_id = current_setting(\'app.tenant_id\')::int);\nINSERT INTO shop.orders VALUES (1, 7, 500), (2, 8, 900);\nSET ROLE shop_api;\nSELECT set_config(\'app.tenant_id\', \'7\', false);\nSELECT * FROM shop.orders;          -- only tenant 7\nRESET ROLE;', 'The policy filters rows for every query by shop_api.'],
      ['Hash a password with pgcrypto and check it.', 'CREATE EXTENSION IF NOT EXISTS pgcrypto;\nSELECT crypt(\'MyPass!23\', gen_salt(\'bf\')) AS hash \\gset\nSELECT :\'hash\' = crypt(\'MyPass!23\', :\'hash\') AS correct, :\'hash\' = crypt(\'wrong\', :\'hash\') AS wrong;', '\\gset stores the result in a psql variable.'],
      ['Review roles and privileges.', '\\du\n\\dp shop.*\nSELECT rolname, rolsuper, rolbypassrls FROM pg_roles WHERE rolname NOT LIKE \'pg_%\';', 'Only administrators should have rolsuper or rolbypassrls.']
    ]
  },
  examples: [
    {
      title: 'Who can do what on a table?',
      code: 'SELECT grantee, privilege_type\nFROM information_schema.role_table_grants\nWHERE table_schema = \'shop\' AND table_name = \'orders\'\nORDER BY grantee, privilege_type;',
      explanation: 'A quick permission audit for one table. Run it after every release to make sure no unexpected role gained access.'
    },
    {
      title: 'Safe dynamic SQL with format()',
      code: 'SELECT format(\'SELECT * FROM %I WHERE city = %L\', \'customers\', \'O\'\'Brien Street\');',
      out: '                      format\n---------------------------------------------------\n SELECT * FROM customers WHERE city = \'O\'\'Brien Street\'\n(1 row)',
      explanation: '%I quotes identifiers and %L quotes literals safely, so special characters such as a single quote cannot break out of the string.'
    }
  ],
  best: [
    'Follow least privilege: separate owner, read-write and read-only roles; no superuser for apps.',
    'Use ALTER DEFAULT PRIVILEGES so new tables get the right grants automatically.',
    'Use scram-sha-256, hostssl and sslmode=verify-full; never trust.',
    'Use row-level security for multi-tenant data and column privileges or views for sensitive columns.',
    'Always use parameterised queries; use format(%I, %L) or USING for dynamic SQL.',
    'Audit sensitive access, patch regularly and review roles and grants on a schedule.'
  ],
  mistakes: [
    'Connecting the application as postgres or as the table owner.',
    'Opening port 5432 to 0.0.0.0/0 with password authentication.',
    'Granting on ALL TABLES but forgetting default privileges for future tables.',
    'Building SQL by concatenating user input.',
    'Writing SECURITY DEFINER functions without a fixed search_path.',
    'Storing encryption keys or passwords in the same database or in Git.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Design roles for a school system: admin, teachers (read and update marks), students (read only their own marks) and a reporting tool.\n2. Write the GRANT and ALTER DEFAULT PRIVILEGES statements for a read-only analytics role on schema sales.\n3. Write pg_hba.conf lines that allow app servers in 10.0.5.0/24 to reach database lms with TLS and SCRAM, and reject everything else.\n4. Create an RLS policy so that each student sees only rows where student_id matches current_setting(\'app.student_id\').\n5. Show an example of a vulnerable query in any language and its parameterised version.'
  },
  mini: {
    title: 'Mini project: a secure multi-tenant SaaS schema',
    objective: 'Apply defence in depth to a realistic application.',
    requirements: [
      'Owner, read-write, read-only and auditor roles with default privileges.',
      'Shared tables with tenant_id, RLS policies with FORCE ROW LEVEL SECURITY, and indexes on tenant_id.',
      'Password hashes with pgcrypto and one encrypted PII column with an external key.',
      'pg_hba.conf with hostssl rules and a test script proving that tenants cannot see each other\'s data.'
    ],
    deliverable: 'security.sql, pg_hba.conf, tests.sql and a one-page security design note.'
  },
  takeaways: [
    'Roles are users (LOGIN) or groups; design them by job and follow least privilege.',
    'GRANT, REVOKE and default privileges control access to databases, schemas, tables and functions.',
    'pg_hba.conf, SCRAM and TLS protect connections; never use trust or expose 5432 publicly.',
    'Row-level security and column privileges protect data inside tables.',
    'Hash passwords, encrypt sensitive data, audit access and always use parameterised queries.'
  ],
  quickRef: [
    'CREATE ROLE r NOLOGIN; CREATE ROLE u LOGIN PASSWORD \'...\' IN ROLE r;',
    'GRANT SELECT ON ALL TABLES IN SCHEMA s TO r; ALTER DEFAULT PRIVILEGES ... GRANT ...',
    'hostssl db +group 10.0.0.0/24 scram-sha-256 · sslmode=verify-full',
    'ALTER TABLE t ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON t USING (...) WITH CHECK (...);',
    'crypt(pw, gen_salt(\'bf\')) · format(\'%I %L\') · EXECUTE ... USING'
  ],
  refs: [
    ['Database roles', 'https://www.postgresql.org/docs/current/user-manag.html'],
    ['Privileges', 'https://www.postgresql.org/docs/current/ddl-priv.html'],
    ['Row security policies', 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html'],
    ['Client authentication', 'https://www.postgresql.org/docs/current/client-authentication.html'],
    ['pgcrypto', 'https://www.postgresql.org/docs/current/pgcrypto.html']
  ],
  quiz: [
    ['In PostgreSQL, what is the difference between a user and a group?', ['They are different object types', 'Both are roles; a user has LOGIN, a group usually does not', 'Groups can log in, users cannot', 'There are no groups'], 1, 'Users and groups are both roles; LOGIN makes a role able to connect.'],
    ['Why use ALTER DEFAULT PRIVILEGES?', ['To change passwords', 'So tables created in the future automatically get the right grants', 'To enable RLS', 'To speed up queries'], 1, 'GRANT ON ALL TABLES affects only existing tables.'],
    ['Which pg_hba.conf method should be used for password logins?', ['trust', 'md5', 'scram-sha-256', 'password'], 2, 'SCRAM-SHA-256 is the secure, modern password method.'],
    ['What does a row-level security policy\'s USING clause control?', ['Which columns are visible', 'Which existing rows are visible or changeable', 'Who can log in', 'The table owner'], 1, 'USING filters existing rows; WITH CHECK validates new or changed rows.'],
    ['What is the correct defence against SQL injection?', ['Escaping quotes by hand', 'Parameterised queries (prepared statements)', 'Hiding error messages', 'Using longer passwords'], 1, 'Parameters keep data separate from SQL, so input can never change the statement.']
  ],

  skills: ['Design roles with least privilege', 'Configure authentication and TLS', 'Implement row-level security', 'Prevent SQL injection'],
  prereq: ['Module 02: pg_hba.conf basics', 'Module 10: functions'],
  analogy: 'Database security is like a hospital. The front gate (firewall) lets only staff vehicles in, the reception desk (pg_hba.conf and passwords) checks ID cards, each staff badge opens only certain doors (privileges), a doctor sees only the files of their own patients (row-level security), the most sensitive files are locked in a cabinet (encryption), and CCTV records who entered where (auditing).',
  why: 'Data breaches destroy trust and bring legal penalties. Every company needs engineers who understand roles, privileges, encryption and SQL injection. Security questions about least privilege, RLS for multi-tenant apps and SQL injection are common in backend, DBA and security interviews.',
  workflow: {
    title: 'What happens when a client connects',
    nodes: [
      ['network', 'Network', 'Can it reach port 5432?', 'Client IP', 'Allowed or dropped', 'Firewalls and security groups are the first barrier.'],
      ['hba', 'pg_hba.conf', 'Find the first matching rule', 'Type, database, user, address', 'Auth method or reject', 'No matching line means the connection is refused.'],
      ['tls', 'TLS', 'Encrypt the channel', 'Certificates', 'Encrypted session', 'hostssl lines refuse non-TLS connections.'],
      ['auth', 'Authenticate', 'Prove identity', 'SCRAM / cert / LDAP', 'Logged-in role', 'Failed attempts are logged.'],
      ['privs', 'Privileges', 'Check each statement', 'GRANTs, ownership', 'Allowed or permission denied', 'Every object access is checked against privileges.'],
      ['rls', 'Row security', 'Filter rows', 'Policies', 'Only permitted rows', 'RLS adds conditions to every query on protected tables.']
    ],
    explanation: 'A connection passes the network, pg_hba.conf, TLS, authentication, privileges and row security. Each layer stops a different kind of attack.'
  },
  caseStudy: {
    title: 'One tenant saw another tenant\'s invoices',
    problem: 'A SaaS billing product showed one customer\'s invoices to another after a developer forgot a tenant filter in a new report query.',
    data: 'All tenants shared tables with a tenant_id column, and isolation depended entirely on the application adding WHERE tenant_id = ? to every query.',
    steps: ['The team disabled the report and notified the affected customers.', 'They enabled row-level security on every tenant table with policies based on current_setting(\'app.tenant_id\').', 'The application set the tenant id with set_config(..., true) at the start of each transaction, and connected as a role without BYPASSRLS.', 'They added automated tests that query as tenant A and assert zero rows of tenant B.'],
    result: 'Tenant isolation became a database guarantee. Later bugs in queries could no longer leak data across tenants.',
    limitations: 'Policies added a small cost to every query, solved with indexes on tenant_id; background jobs needed a separate, carefully controlled role.'
  },
  exercises: [
    { title: 'Spot the danger', objective: 'Recognise unsafe authentication.', problem: 'Which pg_hba.conf line is the most dangerous on a production server?', options: ['hostssl shop app 10.0.1.0/24 scram-sha-256', 'host all all 0.0.0.0/0 trust', 'local all postgres peer', 'host all all 0.0.0.0/0 reject'], answer: 1, hints: ['Which one lets anyone in without a password?'], solution: ['trust from any address means anyone can connect as any user.'], explanation: 'Never use trust outside a private laptop.' },
    { title: 'RLS clause', type: 'Short answer', objective: 'Recall policy clauses.', problem: 'Which policy clause validates new or updated rows (two words)?', accept: ['WITH CHECK', 'with check'], hints: ['It "checks" what you write.'], solution: ['WITH CHECK'], explanation: 'USING filters existing rows; WITH CHECK validates rows being written.' },
    { title: 'Least privilege', objective: 'Pick the right grant.', problem: 'A reporting tool only needs to read the sales schema. Which grant fits?', options: ['GRANT ALL ON DATABASE', 'Make it a superuser', 'GRANT USAGE ON SCHEMA sales + SELECT ON ALL TABLES IN SCHEMA sales', 'GRANT CREATE ON SCHEMA sales'], answer: 2, hints: ['Read only, one schema.'], solution: ['USAGE to enter the schema and SELECT on its tables.'], explanation: 'Add default privileges so new tables are readable too.' },
    { title: 'Injection payload', objective: 'Understand injection.', problem: 'An app builds "WHERE email = \'" + input + "\'". How many rows does input \' OR \'1\'=\'1 return from a 500-row users table?', answer: 500, hints: ['The condition becomes always true.'], solution: ['email = \'\' OR \'1\'=\'1\' is true for every row.'], explanation: 'Parameterised queries make this attack impossible.' }
  ],
  checks: [
    ['Since PostgreSQL 15, can ordinary users create objects in the public schema by default?', ['Yes', 'No', 'Only superusers can read it', 'Only on Windows'], 1, 'PostgreSQL 15 revoked CREATE on public from PUBLIC by default.'],
    ['Which sslmode verifies both the certificate chain and the host name?', ['require', 'prefer', 'verify-ca', 'verify-full'], 3, 'verify-full also checks the host name and protects against man-in-the-middle attacks.'],
    ['Which roles bypass row-level security by default?', ['All roles', 'Superusers, roles with BYPASSRLS, and the table owner (unless FORCE is set)', 'No one', 'Only read-only roles'], 1, 'FORCE ROW LEVEL SECURITY applies policies to the owner too.']
  ],
  cheat: ['Role = user (LOGIN) or group · least privilege', 'GRANT / REVOKE · ALTER DEFAULT PRIVILEGES', 'hostssl + scram-sha-256 · verify-full · no trust', 'ENABLE/FORCE ROW LEVEL SECURITY · CREATE POLICY USING / WITH CHECK', 'crypt()+gen_salt(\'bf\') · parameters · format(%I, %L)'],
  next: 'Module 14 protects you from disasters: backup strategies, pg_dump and pg_restore, physical backups and point-in-time recovery, backup tools, streaming and logical replication, failover with Patroni, high availability and disaster recovery drills.'
};
