---
title: Load testing Postgres using the pgbench utility
date: 2024-03-28
description: A quick guide on using pgbench — the built-in Postgres benchmarking utility — to simulate concurrent clients and measure TPS.
---

A lot of times during testing my postgres db I have come across situations and asked questions like:

- How do I generate lots of data to test my postgres db instance?
- How do I test my db against a lot of concurrent users?
- How do I test each user with more than 1 transaction being performed at a given time?

And that is where I researched a bit to look for a tool or utility that can help me with my requirements,
turns out there is an existing utility shipped with postgres called `pgbench`. I will discuss below the use case
and provide a quick guide on how to use this utility.

### Use-Cases

This blog post covers `pgbench` — a postgres utility which you can use to benchmark your PostgresDB. It has a lot of use cases and I would like to mention below a small guide on using the utility.

But before jumping right into the commands, first lets understand what `pgbench` is. `pgbench` is a postgres extension binary that is shipped with `postgres-client`. `pgbench` is a loose **TPC-B** type of benchmarking program. A **TPC-B** type of benchmark is one that measures the performance of a database system in a transactional processing workload — you can read about it more [here](https://www.tpc.org/tpcb/).

By default `pgbench` runs a sequence of same commands involving seven `SELECT`, `UPDATE`, and `INSERT` commands per transaction. Optionally you can also supply your own transactional scripts to execute.

### Usage

If you run `pgbench` in default mode it needs to initialize some additional tables in your database to perform load test, the tables being — `pgbench_accounts`, `pgbench_branches`, `pgbench_history`, and `pgbench_tellers`.

Assuming you are running a local postgres instance, to initialize `pgbench` you can use the following command:

```bash
pgbench -i -h localhost -p 5432 -U postgres -d mydb
```

This will generate the following new tables in the public schema:

```
public | pgbench_accounts      | table | postgres
public | pgbench_branches      | table | postgres
public | pgbench_history       | table | postgres
public | pgbench_tellers       | table | postgres
```

In **default** settings the above tables are generated with a scaling factor of *1*, which means the number of rows will be:

```
table                   # of rows
---------------------------------
pgbench_branches        1
pgbench_tellers         10
pgbench_accounts        100000
pgbench_history         0
```

You can customize the scaling factor to increase the number of rows using the `-S` flag.

Each transaction performed looks like:

```sql
BEGIN;
UPDATE pgbench_accounts SET abalance = abalance + :delta WHERE aid = :aid;
SELECT abalance FROM pgbench_accounts WHERE aid = :aid;
UPDATE pgbench_tellers SET tbalance = tbalance + :delta WHERE tid = :tid;
UPDATE pgbench_branches SET bbalance = bbalance + :delta WHERE bid = :bid;
INSERT INTO pgbench_history (tid, bid, aid, delta, mtime) VALUES (:tid, :bid, :aid, :delta, CURRENT_TIMESTAMP);
END;
```

For each client database session simulation you can add more concurrent clients using the `-c` flag — for example `-c 100` means 100 concurrent clients.

To distribute the load and utilize threads, use the `-j` flag (jobs/threads).

Using the `-t` flag you can specify the number of transactions each client should execute (default is `10`).

Putting it all together:

```bash
pgbench -h localhost -p 5432 -U postgres -d mydb -c 100 -t 50 -j 4
```

This simulates a workload where 100 clients each perform 50 transactions on the `mydb` database using 4 threads for parallel execution.

### Output and observation

```
transaction type: <builtin: TPC-B (sort of)>
scaling factor: 1
query mode: simple
number of clients: 50
number of threads: 4
number of transactions per client: 50
number of transactions actually processed: 2500/2500
latency average = 73.682 ms
initial connection time = 231.074 ms
tps = 678.588102 (without initial connection time)
```

If all transactions are processed, `number of clients × number of transactions per client` should equal total transactions processed.

**Latency average** — average latency per transaction.

**TPS (transactions per second)** — the higher the number, the more transactions the DB can handle.

#### Additional resources

- Official docs: [https://www.postgresql.org/docs/current/pgbench.html](https://www.postgresql.org/docs/current/pgbench.html)
- Further reading: [Generating lots of test data with Postgres — fast and faster](https://kmoppel.github.io/2022-12-23-generating-lots-of-test-data-with-postgres-fast-and-faster/)
