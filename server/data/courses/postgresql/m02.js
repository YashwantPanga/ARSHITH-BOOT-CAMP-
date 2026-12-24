export default {
  n: 2,
  title: 'Installation and Setup',
  description: 'Planning an installation, installing PostgreSQL on Windows, Ubuntu, RHEL-family Linux, macOS and Docker, starting and stopping the server, using psql like a professional, pgAdmin and DBeaver, the main configuration files (postgresql.conf and pg_hba.conf), and building your first real setup.',
  intro: 'Before you can practise PostgreSQL on your own computer, you need to install the server and a client. The good news is that PostgreSQL is free and installs in a few minutes on every operating system. In companies you will also meet it inside Docker containers and as a managed cloud service, so it helps to know all three ways.\n\nAn installation has two parts. The server is the program that stores the data and answers queries. The client is the program you use to talk to it, such as psql in a terminal or pgAdmin with a graphical window. When you install PostgreSQL you usually get both.\n\nIn this module you will install PostgreSQL step by step, connect with psql, learn the psql commands every developer and DBA uses, look at the two most important configuration files, and create a real database with its own user. Take your time here; a clean setup saves hours of confusion later.',
  objectives: [
    'Choose a PostgreSQL version and plan an installation (port, password, data directory).',
    'Install PostgreSQL on Windows, Ubuntu, RHEL-family Linux, macOS or Docker.',
    'Start, stop, restart and reload the server, and check that it is running.',
    'Connect with psql and use its meta-commands such as \\l, \\c, \\dt and \\d.',
    'Explain what postgresql.conf and pg_hba.conf control.',
    'Create a database and a separate login role for an application.'
  ],
  terms: [
    ['Server', 'The PostgreSQL program (postgres) that stores data and answers queries.'],
    ['Client', 'A program that connects to the server, such as psql, pgAdmin or your app.'],
    ['psql', 'The official interactive terminal for PostgreSQL.'],
    ['Cluster', 'One PostgreSQL server instance with its data directory; it can hold many databases.'],
    ['Data directory (PGDATA)', 'The folder where the cluster keeps its files and configuration.'],
    ['Superuser', 'A role with full rights; the default one is called postgres.'],
    ['Role', 'A PostgreSQL user or group. A role with LOGIN can connect.'],
    ['postgresql.conf', 'The main configuration file: memory, connections, logging, port.'],
    ['pg_hba.conf', 'The file that decides who may connect, from where and how they prove who they are.'],
    ['Meta-command', 'A psql command that starts with a backslash, such as \\dt.'],
    ['Docker image', 'A ready-made package that runs PostgreSQL in a container.'],
    ['Reload', 'Telling the server to re-read its configuration without stopping it.']
  ],
  diagramTitle: 'The pieces of a PostgreSQL installation',
  ascii: '  Your computer\n  +----------------------------------------------------------------+\n  |  Clients                         Server (cluster)               |\n  |  +--------+   port 5432    +-------------------------------+   |\n  |  | psql   | -------------> | postgres processes            |   |\n  |  +--------+                |                               |   |\n  |  +--------+                | Data directory (PGDATA)       |   |\n  |  | pgAdmin| -------------> |  postgresql.conf  (settings)  |   |\n  |  +--------+                |  pg_hba.conf      (who/how)   |   |\n  |  +--------+                |  base/  -> databases           |   |\n  |  | Your app| ------------> |  pg_wal/ -> write-ahead log    |   |\n  |  +--------+                +-------------------------------+   |\n  +----------------------------------------------------------------+',
  diagramExplain: 'One server, called a cluster, owns one data directory and listens on one port. Inside it you create many databases. Clients connect over the port, and pg_hba.conf decides whether each connection is allowed.',
  sections: [
    {
      h: '1. Before you install',
      t: 'Pick a supported major version. Each major version is supported for five years, so choose a recent one such as 16, 17 or 18 for new projects. Write down three things during installation: the port (5432 by default), the password you give the postgres superuser, and the data directory. Many beginners forget the password and have to reinstall, so save it somewhere safe.\n\nYou also need enough disk space (a few hundred MB for practice), and on Windows you need administrator rights to install. If another program already uses port 5432, for example an older PostgreSQL, the installer will offer 5433 instead; remember which port you chose.\n\nFor learning, a local installation is best. For team projects, Docker is popular because everyone runs exactly the same version. In production, many companies use a managed service such as Amazon RDS, Google Cloud SQL, Azure Database for PostgreSQL, Supabase or Neon, where the cloud provider handles backups and upgrades.',
      table: [
        ['Option', 'Good for', 'Things to know'],
        ['Local install', 'Learning and practice', 'Fast, works offline, you manage everything'],
        ['Docker', 'Teams, testing, many versions side by side', 'Needs Docker; use a volume to keep data'],
        ['Managed cloud', 'Production apps', 'Backups and upgrades handled; costs money']
      ]
    },
    {
      h: '2. Installing on Windows',
      t: 'Download the installer from postgresql.org (the Windows page links to the EDB installer). Run it as administrator and accept the default components: PostgreSQL Server, pgAdmin 4, Command Line Tools and Stack Builder (Stack Builder is optional). Keep the default data directory, enter a strong password for the postgres superuser, keep port 5432, and choose your locale.\n\nWhen it finishes, PostgreSQL runs as a Windows service that starts automatically. Open SQL Shell (psql) from the Start menu, press Enter to accept the defaults for server, database, port and username, and type your password. If you see the postgres=# prompt, the installation works.\n\nTo use psql from any terminal, add the bin folder (for example C:\\Program Files\\PostgreSQL\\17\\bin) to the PATH environment variable. You can then run psql -U postgres in PowerShell or Command Prompt.',
      code: 'psql -U postgres -h localhost\nPassword for user postgres: ********\npsql (17.2)\nType "help" for help.\n\npostgres=# SELECT version();',
      lang: 'bash',
      out: ' PostgreSQL 17.2 on x86_64-windows, compiled by msvc-19.41, 64-bit\n(1 row)'
    },
    {
      h: '3. Installing on Linux (Ubuntu/Debian and RHEL/Rocky/AlmaLinux)',
      t: 'On Ubuntu and Debian, the simplest way is the distribution package: sudo apt install postgresql. For the newest version, add the official PostgreSQL apt repository (PGDG) first, as described on postgresql.org. The package creates a cluster, starts the service and creates a Linux user called postgres that matches the database superuser.\n\nOn Red Hat Enterprise Linux, Rocky Linux and AlmaLinux, install the PGDG repository RPM, then install postgresql17-server (change 17 to your version), run the initdb setup command once to create the data directory, and enable the service so it starts at boot.\n\nOn Linux, the postgres superuser normally logs in with peer authentication, which means "the Linux user postgres may log in as the database user postgres". That is why you run sudo -u postgres psql instead of typing a password. You will learn how to change this in pg_hba.conf later in this module.',
      code: '# Ubuntu / Debian\nsudo apt update\nsudo apt install -y postgresql\nsudo systemctl status postgresql\nsudo -u postgres psql\n\n# RHEL / Rocky / AlmaLinux (version 17)\nsudo dnf install -y postgresql17-server\nsudo /usr/pgsql-17/bin/postgresql-17-setup initdb\nsudo systemctl enable --now postgresql-17',
      lang: 'bash'
    },
    {
      h: '4. Installing on macOS and in Docker',
      t: 'On macOS the easiest options are Postgres.app (a single app you drag into Applications and start with one click) and Homebrew (brew install postgresql@17, then brew services start postgresql@17). Both include psql. With Homebrew, your macOS user becomes a superuser, so you can connect with psql postgres.\n\nDocker runs PostgreSQL inside a container. One command downloads the official image and starts the server. The -e options set the password and the first database, -p 5432:5432 makes the container reachable on your machine, and -v creates a named volume so your data survives when the container is removed. Never run a database container without a volume unless you are happy to lose the data.\n\nFor projects with an app and a database, Docker Compose describes both in one docker-compose.yml file, so the whole team starts the same setup with docker compose up -d.',
      code: '# macOS with Homebrew\nbrew install postgresql@17\nbrew services start postgresql@17\npsql postgres\n\n# Docker: PostgreSQL 17 with a persistent volume\ndocker run -d --name pg17 \\\n  -e POSTGRES_PASSWORD=StrongPass123 \\\n  -e POSTGRES_DB=college \\\n  -p 5432:5432 \\\n  -v pgdata:/var/lib/postgresql/data \\\n  postgres:17\n\ndocker exec -it pg17 psql -U postgres -d college',
      lang: 'bash'
    },
    {
      h: '5. Starting, stopping and reloading',
      t: 'The server must be running before any client can connect. On Linux with systemd, use systemctl start, stop, restart and status. On Windows, use the Services app or net start and net stop. pg_ctl is PostgreSQL\'s own control tool and works everywhere: pg_ctl -D <data directory> start, stop, restart or reload.\n\nKnow the difference between restart and reload. A restart stops the server and starts it again, which disconnects every user; some settings such as shared_buffers and port need a restart. A reload only asks the server to re-read its configuration files; many settings such as logging options and pg_hba.conf changes take effect with a reload, and no one is disconnected. From inside psql you can reload with SELECT pg_reload_conf();.\n\nWhen something does not start, read the server log. On Ubuntu it is in /var/log/postgresql/, on Windows in the data directory under log, and in Docker you see it with docker logs.',
      table: [
        ['Task', 'Linux (systemd)', 'Windows', 'Any system'],
        ['Start', 'sudo systemctl start postgresql', 'net start postgresql-x64-17', 'pg_ctl -D DATA start'],
        ['Stop', 'sudo systemctl stop postgresql', 'net stop postgresql-x64-17', 'pg_ctl -D DATA stop'],
        ['Restart', 'sudo systemctl restart postgresql', 'Services app → Restart', 'pg_ctl -D DATA restart'],
        ['Reload config', 'sudo systemctl reload postgresql', 'pg_ctl reload', 'SELECT pg_reload_conf();'],
        ['Status', 'sudo systemctl status postgresql', 'Services app', 'pg_ctl -D DATA status']
      ]
    },
    {
      h: '6. psql in depth',
      t: 'psql is the tool every PostgreSQL professional uses, because it is fast, works over SSH and is always available. You connect with psql -h host -p port -U user -d database. Inside psql there are two kinds of input: SQL statements, which end with a semicolon and run on the server, and meta-commands, which start with a backslash and are handled by psql itself.\n\nThe meta-commands you will use every day are \\l (list databases), \\c dbname (connect to another database), \\dt (list tables), \\d tablename (describe a table), \\dn (list schemas), \\du (list roles), \\x (expanded display for wide rows), \\timing (show how long each query takes), \\i file.sql (run a script) and \\q (quit). \\? lists all meta-commands and \\h SELECT shows help for any SQL command.\n\nThe prompt tells you where you are: college=# means you are a superuser in the college database, and college=> means a normal user. If the prompt changes to college-#, psql is waiting for the rest of a statement, usually because you forgot the semicolon.',
      table: [
        ['Command', 'What it does'],
        ['\\l', 'List all databases'],
        ['\\c college', 'Connect to the college database'],
        ['\\dt', 'List tables in the current database'],
        ['\\d students', 'Show the columns, types, keys and indexes of a table'],
        ['\\du', 'List roles (users)'],
        ['\\x', 'Toggle expanded display (one column per line)'],
        ['\\timing', 'Show the time taken by each query'],
        ['\\i setup.sql', 'Run the SQL commands in a file'],
        ['\\q', 'Quit psql']
      ]
    },
    {
      h: '7. Graphical tools: pgAdmin and DBeaver',
      t: 'pgAdmin is the official graphical tool for PostgreSQL. You register a server once (host, port, user, password), and then you can browse databases, schemas and tables in a tree, view and edit data, run SQL in the Query Tool, and see visual explain plans. It installs with PostgreSQL on Windows and can be added on other systems.\n\nDBeaver is a free multi-database tool that many developers like because it also connects to MySQL, Oracle and others. Its ER diagram view is helpful when you learn database design. Other tools you may meet are DataGrip (paid, by JetBrains) and the PostgreSQL extensions for Visual Studio Code.\n\nUse graphical tools to explore and learn, but keep practising psql. On servers you usually have only a terminal, and interviewers often ask psql questions.'
    },
    {
      h: '8. Configuration basics: postgresql.conf and pg_hba.conf',
      t: 'Two files in the data directory control most behaviour. postgresql.conf holds settings such as listen_addresses (which network addresses the server listens on), port, max_connections, shared_buffers (memory cache size), work_mem (memory for sorts) and logging options. You can see any setting with SHOW setting_name; and find the file with SHOW config_file;. ALTER SYSTEM SET writes a setting to postgresql.auto.conf, which overrides postgresql.conf.\n\npg_hba.conf (host-based authentication) decides who may connect. Each line has a connection type (local or host), a database, a user, an address and an authentication method. The method scram-sha-256 asks for a password stored securely; peer trusts the operating-system user on local connections; trust lets anyone in without a password and must never be used outside a private laptop. PostgreSQL reads the lines from top to bottom and uses the first one that matches.\n\nBy default PostgreSQL listens only on localhost, so other computers cannot connect. To allow your app server, set listen_addresses and add a host line for that address in pg_hba.conf, then reload. Security is covered fully in Module 13.',
      code: '-- Inside psql\nSHOW config_file;\nSHOW hba_file;\nSHOW max_connections;\nALTER SYSTEM SET log_min_duration_statement = \'500ms\';\nSELECT pg_reload_conf();\n\n# pg_hba.conf (one rule per line)\n# TYPE  DATABASE  USER      ADDRESS          METHOD\nlocal   all       postgres                   peer\nhost    college   app_user  10.0.0.15/32     scram-sha-256\nhost    all       all       127.0.0.1/32     scram-sha-256'
    },
    {
      h: '9. Your first real setup: a database and an application user',
      t: 'Never let an application connect as the postgres superuser. If the app is hacked, the attacker gets full control of the server. Instead, create a separate role with only the rights the app needs, and a database owned by that role.\n\nThe example creates a login role called college_app with a password, creates a database called college owned by it, connects to it and creates a first table. Later modules add finer permissions, but this pattern (one database and one owner role per application) is already a professional habit.\n\nA connection string combines everything into one line that apps use: postgresql://college_app:password@localhost:5432/college. Keep passwords out of source code; put them in environment variables or a secrets manager.',
      code: 'CREATE ROLE college_app WITH LOGIN PASSWORD \'Ch@ngeMe2026\';\nCREATE DATABASE college OWNER college_app;\n\\c college college_app\n\nCREATE TABLE students (\n    student_id SERIAL PRIMARY KEY,\n    name       TEXT NOT NULL\n);\n\\dt',
      out: '          List of relations\n Schema |   Name   | Type  |    Owner\n--------+----------+-------+-------------\n public | students | table | college_app\n(1 row)'
    }
  ],
  lab: {
    title: 'Hands-on Lab 02: install, connect and set up',
    steps: [
      ['Install PostgreSQL with the method for your system (Windows installer, apt, dnf, Homebrew or Docker). Save your superuser password.', null, 'Use the default port 5432 unless another program is already using it.'],
      ['Check the version from a terminal.', 'psql --version', 'You should see something like psql (PostgreSQL) 17.2.'],
      ['Connect as the superuser and look around.', 'psql -U postgres -h localhost\n\\l\n\\du\nSHOW data_directory;', 'On Linux use sudo -u postgres psql instead of a password.'],
      ['Create an application role and database.', 'CREATE ROLE college_app WITH LOGIN PASSWORD \'Ch@ngeMe2026\';\nCREATE DATABASE college OWNER college_app;', 'One role and one database per app is a good habit.'],
      ['Reconnect as the new role and create a table.', '\\c college college_app\nCREATE TABLE notes (id SERIAL PRIMARY KEY, body TEXT);\n\\d notes', '\\d shows the columns, the SERIAL default and the primary-key index.'],
      ['Turn on timing and run a query, then quit.', '\\timing\nSELECT now();\n\\q', '\\timing shows how long each statement takes, which you will use often for tuning.']
    ]
  },
  examples: [
    {
      title: 'Useful system information queries',
      code: 'SELECT version();\nSELECT current_database(), current_user;\nSHOW port;\nSHOW server_encoding;\nSELECT pg_size_pretty(pg_database_size(current_database())) AS db_size;',
      out: ' current_database | current_user\n------------------+-------------\n college          | college_app\n\n port\n------\n 5432\n\n server_encoding\n-----------------\n UTF8\n\n db_size\n---------\n 7621 kB',
      explanation: 'These queries tell you which server, database and user you are connected to. Run them first whenever you connect to an unfamiliar server.'
    },
    {
      title: 'A Docker Compose file for an app and its database',
      lang: 'yaml',
      code: 'services:\n  db:\n    image: postgres:17\n    environment:\n      POSTGRES_USER: college_app\n      POSTGRES_PASSWORD: Ch@ngeMe2026\n      POSTGRES_DB: college\n    ports:\n      - "5432:5432"\n    volumes:\n      - pgdata:/var/lib/postgresql/data\nvolumes:\n  pgdata:',
      explanation: 'docker compose up -d starts the database with a named volume. Every teammate gets the same version and settings.'
    }
  ],
  best: [
    'Choose a recent supported major version and note the port, password and data directory.',
    'Use a separate login role for each application, never the postgres superuser.',
    'Always give Docker databases a volume so data survives container removal.',
    'Prefer reload over restart when a setting allows it.',
    'Use scram-sha-256 password authentication; never use trust on shared machines.',
    'Learn psql meta-commands; they work on every server, even over SSH.'
  ],
  mistakes: [
    'Forgetting the superuser password set during installation.',
    'Typing SQL without a semicolon and waiting while psql shows the -# prompt.',
    'Editing pg_hba.conf and forgetting to reload, so the change does nothing.',
    'Running a Docker container without -v and losing all data when it is removed.',
    'Opening port 5432 to the whole internet with listen_addresses = \'*\' and weak passwords.',
    'Connecting the application as postgres "just for now" and never changing it.'
  ],
  exercise: {
    title: 'Practice problems',
    problem: '1. Install PostgreSQL and run SELECT version(); write down the major and minor version.\n2. Use \\l, \\du and \\conninfo and explain what each one shows.\n3. Find the location of postgresql.conf and pg_hba.conf on your machine with SHOW.\n4. Start a second PostgreSQL in Docker on port 5433 and connect to it with psql -p 5433.\n5. Create a role library_app and a database library owned by it, then connect as library_app.'
  },
  mini: {
    title: 'Mini project: a reproducible dev database',
    objective: 'Create a setup that any teammate can run in one command.',
    requirements: [
      'A docker-compose.yml with PostgreSQL 17, a named volume and an application user.',
      'An init.sql script that creates two tables and inserts sample rows.',
      'Mount init.sql into /docker-entrypoint-initdb.d/ so it runs on first start.',
      'A README with the connection string and the psql command to connect.'
    ],
    deliverable: 'A folder with docker-compose.yml, init.sql and README.md that starts a ready database with docker compose up -d.'
  },
  takeaways: [
    'An installation has a server (cluster with a data directory) and clients such as psql and pgAdmin.',
    'Install with the Windows installer, apt, dnf, Homebrew, Postgres.app or the official Docker image.',
    'Restart for settings like shared_buffers; reload for logging and pg_hba.conf changes.',
    'psql meta-commands (\\l, \\c, \\dt, \\d, \\du, \\x, \\timing, \\q) are essential daily tools.',
    'postgresql.conf controls behaviour; pg_hba.conf controls who may connect and how.'
  ],
  quickRef: [
    'psql -h localhost -p 5432 -U user -d db',
    '\\l · \\c db · \\dt · \\d table · \\du · \\x · \\timing · \\i file.sql · \\q',
    'SHOW config_file; · SHOW hba_file; · SELECT pg_reload_conf();',
    'CREATE ROLE app WITH LOGIN PASSWORD \'...\'; CREATE DATABASE db OWNER app;',
    'docker run -d -e POSTGRES_PASSWORD=... -p 5432:5432 -v pgdata:/var/lib/postgresql/data postgres:17'
  ],
  refs: [
    ['Downloads for every platform', 'https://www.postgresql.org/download/'],
    ['psql reference', 'https://www.postgresql.org/docs/current/app-psql.html'],
    ['Server configuration', 'https://www.postgresql.org/docs/current/runtime-config.html'],
    ['The pg_hba.conf file', 'https://www.postgresql.org/docs/current/auth-pg-hba-conf.html'],
    ['Official PostgreSQL Docker image', 'https://hub.docker.com/_/postgres']
  ],
  quiz: [
    ['Which psql meta-command lists all databases?', ['\\dt', '\\l', '\\du', '\\q'], 1, '\\l lists databases. \\dt lists tables, \\du lists roles and \\q quits.'],
    ['Which file decides which users may connect from which addresses?', ['postgresql.conf', 'pg_hba.conf', 'pg_ident.conf only', 'docker-compose.yml'], 1, 'pg_hba.conf holds host-based authentication rules.'],
    ['After editing pg_hba.conf, what is the minimum you must do?', ['Reinstall PostgreSQL', 'Restart the computer', 'Reload the configuration', 'Nothing, it applies instantly'], 2, 'A reload (for example SELECT pg_reload_conf();) makes the server re-read pg_hba.conf.'],
    ['Why should a Docker PostgreSQL container use a volume?', ['To make queries faster', 'So data survives when the container is removed', 'To change the port', 'Volumes are required by psql'], 1, 'Without a volume, the data lives inside the container and disappears with it.'],
    ['Which authentication method should never be used on a shared server?', ['scram-sha-256', 'peer', 'trust', 'cert'], 2, 'trust lets anyone matching the line connect without a password.']
  ],

  skills: ['Install PostgreSQL on any platform', 'Use psql fluently', 'Read basic configuration', 'Create roles and databases'],
  prereq: ['Module 01: what PostgreSQL is'],
  analogy: 'Installing PostgreSQL is like opening a bank branch. The server is the branch with its vault (the data directory), the port is the front door, pg_hba.conf is the security guard who checks IDs, and psql or pgAdmin are the counters where customers make requests.',
  why: 'Every database job starts with a working setup. Developers set up local and Docker databases, DevOps engineers automate installations, and DBAs tune configuration files. Interviewers often ask about psql commands, the difference between reload and restart, and pg_hba.conf.',
  workflow: {
    title: 'From download to your first table',
    nodes: [
      ['choose', 'Choose', 'Pick version and method', 'OS and project needs', 'PostgreSQL 17 via installer or Docker', 'Recent supported versions get five years of fixes.'],
      ['install', 'Install', 'Run the installer or image', 'Port, password, data directory', 'A running cluster', 'The installer creates the data directory and the postgres superuser.'],
      ['verify', 'Verify', 'Check the service', 'systemctl status / Services app', 'Server is running', 'If it is not running, read the server log.'],
      ['connect', 'Connect', 'Open psql', 'psql -U postgres', 'postgres=# prompt', 'The prompt shows the database you are in and whether you are a superuser.'],
      ['secure', 'Set up', 'Create role and database', 'CREATE ROLE / CREATE DATABASE', 'college owned by college_app', 'Apps connect with their own limited role.'],
      ['build', 'Build', 'Create the first table', 'CREATE TABLE', 'A table visible in \\dt', 'You are ready to start designing and querying.']
    ],
    explanation: 'A clean setup follows six steps: choose, install, verify, connect, set up a role and database, and build. Skipping the role step is the most common security mistake.'
  },
  caseStudy: {
    title: 'The weekend outage caused by one config line',
    problem: 'A startup could not reach its database on Monday morning after a developer changed settings on Friday.',
    data: 'The developer had edited pg_hba.conf to allow a new reporting server, made a typo in the address, and restarted the database during a quiet hour.',
    steps: ['The on-call engineer read the server log and saw "invalid IP mask".', 'They fixed the address in pg_hba.conf.', 'They tested the file with SELECT * FROM pg_hba_file_rules; which shows errors per line.', 'They reloaded instead of restarting and confirmed the app reconnected.'],
    result: 'Service returned in minutes. The team now checks pg_hba_file_rules before every reload and keeps configuration files in Git.',
    limitations: 'A config review and a test server would have caught the error before it reached production.'
  },
  exercises: [
    { title: 'List the tables', type: 'Short answer', objective: 'Recall psql meta-commands.', problem: 'Which psql meta-command lists the tables in the current database? Write it exactly.', accept: ['\\dt'], hints: ['It starts with a backslash and d.'], solution: ['\\dt'], explanation: '\\d alone lists tables, views and sequences; \\dt shows only tables.' },
    { title: 'Restart or reload?', objective: 'Know when a restart is needed.', problem: 'You changed shared_buffers in postgresql.conf. What must you do?', options: ['Reload', 'Restart the server', 'Nothing', 'Run VACUUM'], answer: 1, hints: ['shared_buffers is allocated when the server starts.'], solution: ['Memory settings such as shared_buffers need a restart.'], explanation: 'pg_settings shows a context column; "postmaster" settings need a restart.' },
    { title: 'Default superuser', type: 'Short answer', objective: 'Know the default role.', problem: 'What is the name of the default superuser role created by most installations?', accept: ['postgres'], hints: ['Same name as the database system, shortened.'], solution: ['postgres'], explanation: 'Use it only for administration, not for applications.' },
    { title: 'Docker port mapping', objective: 'Read a docker run command.', problem: 'In docker run -p 5433:5432 postgres:17, which port do you use on your laptop to connect?', answer: 5433, hints: ['The format is host:container.'], solution: ['The left number is the port on your machine.'], explanation: 'Inside the container PostgreSQL still listens on 5432.' }
  ],
  checks: [
    ['What does the psql prompt college=> (with >) tell you?', ['You are a superuser', 'You are a normal user in the college database', 'A statement is unfinished', 'You are disconnected'], 1, '# means superuser, > means a normal role. -# would mean an unfinished statement.'],
    ['Where does ALTER SYSTEM SET write its changes?', ['pg_hba.conf', 'postgresql.auto.conf', 'The WAL', 'A new database'], 1, 'postgresql.auto.conf overrides values in postgresql.conf.'],
    ['By default, PostgreSQL listens on which addresses?', ['Every address', 'Only localhost', 'Only the public IP', 'None'], 1, 'listen_addresses defaults to localhost, so remote machines cannot connect until you change it.']
  ],
  cheat: ['Server = cluster + data directory · port 5432', 'Restart: shared_buffers, port · Reload: logs, pg_hba.conf', '\\l \\c \\dt \\d \\du \\x \\timing \\q', 'scram-sha-256 yes · trust no', 'One app = one role + one database'],
  next: 'Module 03 explores how PostgreSQL organises data: databases and schemas, tables, every important data type, NULL, sequences and identity columns, and keys.'
};
