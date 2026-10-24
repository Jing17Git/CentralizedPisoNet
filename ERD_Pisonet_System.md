# Centralized Pisonet System - Entity Relationship Diagram (ERD)

## Database Schema Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CENTRALIZED PISONET SYSTEM - ERD                         │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐
│       USERS          │
│──────────────────────│
│ PK: id               │
│ ──────────────────── │
│     name             │
│     username  (UQ)   │
│     email     (UQ)   │
│     phone            │
│     address          │
│     profile_picture  │
│     password         │
│     role             │
│     created_at       │
│     updated_at       │
└──────────────────────┘
         │
         │ (1:N - manages system)
         │
         ▼
┌──────────────────────┐         ┌──────────────────────┐
│      MACHINES        │◄────────┤    PC_SESSIONS       │
│──────────────────────│  (1:N)  │──────────────────────│
│ PK: id               │         │ PK: id               │
│ ──────────────────── │         │ ──────────────────── │
│     machine_name     │         │     session_id  (UQ) │
│     machine_code (UQ)│─────────┤ FK: pc_unit_number   │
│     ip_address       │         │     user_session_name│
│     location         │         │     start_time       │
│     status           │         │     end_time         │
│     slot_enabled     │         │     remaining_time   │
│     created_at       │         │     status           │
│     updated_at       │         │     created_at       │
└──────────────────────┘         │     updated_at       │
         │                       └──────────────────────┘
         │                                │
         │ (1:N)                          │
         │                                │ (1:1)
         ▼                                ▼
┌──────────────────────┐         ┌──────────────────────┐
│  COIN_TRANSACTIONS   │         │    TRANSACTIONS      │
│──────────────────────│         │──────────────────────│
│ PK: id               │         │ PK: id               │
│ ──────────────────── │         │ ──────────────────── │
│ FK: machine_id       │         │     transaction_id(UQ│
│     coins_inserted   │         │     pc_unit_id       │
│     minutes_purchased│         │     total_coins      │
│     amount           │         │     total_minutes    │
│     created_at       │         │     start_time       │
│     updated_at       │         │     end_time         │
└──────────────────────┘         │     transaction_date │
                                 │     status           │
                                 │     created_at       │
                                 │     updated_at       │
                                 └──────────────────────┘

┌──────────────────────┐
│      SETTINGS        │
│──────────────────────│
│ PK: id               │
│ ──────────────────── │
│     key       (UQ)   │
│     value            │
│     description      │
│     created_at       │
│     updated_at       │
└──────────────────────┘
```

---

## Entity Descriptions

### 1. **USERS**
- **Purpose**: Store administrator and user accounts
- **Key Attributes**:
  - `id`: Primary Key
  - `username`: Unique login identifier
  - `email`: Unique email address
  - `role`: User role (admin/user)
- **Relationships**: Manages the entire system (implicit)

---

### 2. **MACHINES**
- **Purpose**: Represent physical PC units/machines (PC-01, PC-02, PC-03)
- **Key Attributes**:
  - `id`: Primary Key
  - `machine_code`: Unique identifier (e.g., "PC-01", "PC-02")
  - `slot_enabled`: Boolean flag (1=coin slot open, 0=closed)
  - `status`: Machine operational status
- **Relationships**:
  - **1:N** with PC_SESSIONS (one machine has many sessions)
  - **1:N** with COIN_TRANSACTIONS (one machine has many coin records)

---

### 3. **PC_SESSIONS**
- **Purpose**: Track active/ended user sessions on machines
- **Key Attributes**:
  - `id`: Primary Key
  - `session_id`: Unique session identifier (e.g., "SES-ABC123")
  - `pc_unit_number`: Links to machine (foreign key to machines.machine_code)
  - `remaining_time`: Minutes left in session
  - `status`: Active/Ended
- **Relationships**:
  - **N:1** with MACHINES (many sessions belong to one machine)
  - **1:1** with TRANSACTIONS (one session generates one transaction)

---

### 4. **COIN_TRANSACTIONS**
- **Purpose**: Record individual coin insertions (raw coin data)
- **Key Attributes**:
  - `id`: Primary Key
  - `machine_id`: Foreign key to machines.id
  - `coins_inserted`: Number of coins (pulse count)
  - `minutes_purchased`: Time purchased with this coin
  - `amount`: Monetary value (₱1, ₱5, ₱10, ₱20)
- **Relationships**:
  - **N:1** with MACHINES (many coin records belong to one machine)

---

### 5. **TRANSACTIONS**
- **Purpose**: Business-level transaction records for reporting/analytics
- **Key Attributes**:
  - `id`: Primary Key
  - `transaction_id`: Unique transaction identifier
  - `pc_unit_id`: Machine code (e.g., "PC-01")
  - `total_coins`: Total amount paid
  - `total_minutes`: Total time purchased
  - `status`: active/completed/cancelled
- **Relationships**:
  - **1:1** with PC_SESSIONS (one transaction per session)
  - **N:1** implicit with MACHINES via pc_unit_id

---

### 6. **SETTINGS**
- **Purpose**: Store system-wide configuration (coin rates, etc.)
- **Key Attributes**:
  - `id`: Primary Key
  - `key`: Setting name (e.g., "coin_rate_1", "coin_rate_5")
  - `value`: Setting value
- **Relationships**: None (configuration table)

---

## Relationships Summary

| Relationship | Type | Description |
|-------------|------|-------------|
| USERS → System | 1:N | One user manages multiple machines |
| MACHINES → PC_SESSIONS | 1:N | One machine has many sessions |
| MACHINES → COIN_TRANSACTIONS | 1:N | One machine has many coin records |
| PC_SESSIONS → TRANSACTIONS | 1:1 | One session creates one transaction |

---

## Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         COIN INSERTION FLOW                         │
└─────────────────────────────────────────────────────────────────────┘

1. User selects PC-02 and clicks START
   └─> MACHINES.slot_enabled = 1

2. Coin inserted (detected by Orange Pi GPIO)
   └─> coin_listener.py sends to API

3. API accumulates coins (cache)
   └─> Pending coins stored temporarily

4. User clicks DONE
   ├─> COIN_TRANSACTIONS record created
   ├─> PC_SESSIONS record created/extended
   ├─> TRANSACTIONS record created (status='active')
   └─> MACHINES.slot_enabled = 0

5. Session ends (time expires)
   ├─> PC_SESSIONS.status = 'Ended'
   └─> TRANSACTIONS.status = 'completed'
```

---

## Key Business Rules

1. **Coin Slot Control**: Only ONE machine can have `slot_enabled=1` at a time
2. **Session Management**: One active session per machine maximum
3. **Transaction Tracking**: 
   - COIN_TRANSACTIONS = raw coin data (multiple per session)
   - TRANSACTIONS = aggregated business record (one per session)
4. **Coin Rates** (stored in SETTINGS):
   - ₱1 = 5 minutes
   - ₱5 = 25 minutes
   - ₱10 = 50 minutes
   - ₱20 = 100 minutes

---

## Database Indexes

### Performance Optimization
- `machines.machine_code` - UNIQUE INDEX
- `pc_sessions.session_id` - UNIQUE INDEX
- `pc_sessions.pc_unit_number` - INDEX
- `pc_sessions.status` - INDEX
- `transactions.transaction_id` - UNIQUE INDEX
- `transactions.pc_unit_id` - INDEX
- `transactions.transaction_date` - INDEX
- `transactions.status` - INDEX
- `coin_transactions.machine_id` - INDEX

---

## Cascade Rules

- **MACHINES deleted** → CASCADE delete COIN_TRANSACTIONS
- **MACHINES deleted** → CASCADE delete PC_SESSIONS
- **PC_SESSIONS deleted** → No cascade (TRANSACTIONS kept for history)

---

## Additional Notes

1. **Multi-Machine Setup**: System supports 3 machines (PC-01, PC-02, PC-03) with one shared coin slot
2. **GPIO Hardware**: Orange Pi controls coin slot via Pin 5 (GPIO 11)
3. **API Authentication**: All API calls use `X-API-Token` header
4. **Cache Layer**: Pending coins stored in Laravel cache (database driver) for 10 minutes
5. **Real-time Updates**: Web interface polls every 2 seconds for session updates

---

Generated: 2026-06-06  
System: Centralized Pisonet Management System  
Version: 1.0
