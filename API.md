# ICE Computer Institute — API Reference

All backend endpoints live under Next.js App Router route handlers (`src/app/api/**`), validate input with Zod (`src/lib/validators/domain.ts`), and enforce Better Auth session & role checks (`src/lib/api-helpers.ts`).

- **Base URL (local / Docker):** `http://localhost:3000`
- **Content-Type:** `application/json`

---

## 1. Authentication (Better Auth)

Better Auth handles session cookies at `/api/auth/*`. Every domain API route requires an authenticated session cookie; admin-only endpoints reject `"user"` accounts with `403`.

### Sign Up (`POST /api/auth/signup`)

Public registration endpoint (`src/app/api/auth/signup/route.ts`) that validates input with Zod, creates a Better Auth account with default role `"user"`, and sets the session cookie. (Better Auth's built-in `/api/auth/sign-up/email` is also active via `[...all]`.)

Required fields: `name` (2–80 chars), `email`, `password` (6–100 chars).

```bash
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Front Desk Staff",
    "email": "desk@iceinstitute.in",
    "password": "DeskUser@123"
  }'
```

Response (`201`):

```json
{
  "user": {
    "id": "...",
    "name": "Front Desk Staff",
    "email": "desk@iceinstitute.in",
    "role": "user"
  }
}
```

### Sign In (Email & Password)

```bash
curl -i -c cookies.txt -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{
    "email": "suhelali72786@gmail.com",
    "password": "SUhelali@72786"
  }'
```

### Check Current Session

```bash
curl -b cookies.txt http://localhost:3000/api/auth/get-session
```

### Sign Out

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/auth/sign-out
```

### Browser `fetch` Note
From client components on the same origin, `fetch("/api/...")` automatically includes the Better Auth session cookie.

---

## 2. Error Format & Status Codes

Errors return JSON:

```json
{
  "error": "Validation failed.",
  "details": {
    "sName": ["Student name is required"]
  }
}
```

| Status | Meaning |
| --- | --- |
| `200` / `201` | Success / Resource created |
| `400` | Invalid JSON or Zod validation failure (`details` included) |
| `401` | Missing or expired Better Auth session |
| `403` | Authenticated, but role lacks permission (`admin` required) |
| `404` | Student, attendance session, or expense record not found |
| `409` | Duplicate `studentId`, `receiptNo`, `email`, or already checked in |
| `500` | Unexpected server error |

---

## 3. Students (`/api/students`)

### `GET /api/students`
**Roles:** `admin`, `user`

Query parameters:
- `nextId=true` — returns only `{ "nextId": "ICE20265" }`
- `search` — matches `sName`, `fName`, `studentId`, `mob`, or `course` (case-insensitive)
- `course` — exact course filter (e.g., `ADCA`, `TALLY PRIME`)
- `page` — page number (default `1`)
- `pageSize` — rows per page (`1`–`100`, default `12`)

```bash
curl -b cookies.txt "http://localhost:3000/api/students?search=ADCA&page=1&pageSize=10"
```

### `POST /api/students`
**Roles:** `admin`, `user`

Creates a student inside a single `prisma.$transaction`, auto-generates `studentId` (`ICE<YEAR><N>`) if omitted, creates `noOfInstallment` monthly installment rows, and settles any initial `depositFee` FIFO across those installments.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{
    "sName": "ROHIT KUMAR",
    "fName": "DINESH KUMAR",
    "mName": "KAMLA DEVI",
    "dob": "2005-06-15",
    "gender": "Male",
    "course": "ADCA",
    "addFee": 500,
    "admissionDate": "2026-12-02",
    "courseFee": 12000,
    "depositFee": 2000,
    "mob": "9839112233",
    "address": "Bhopa Bazar, Chauri Chaura, Gorakhpur",
    "courseDuration": "12 Months",
    "noOfInstallment": 6
  }'
```

Response (`201`): `{ "student": { ..., "dueFee": 10000 }, "installments": [...] }`

### `GET /api/students/[studentId]`
**Roles:** `admin`, `user`

Returns `{ "student": { ..., "dueFee": ..., "installments": [...], "fees": [...], "attendances": [...] } }`.

```bash
curl -b cookies.txt http://localhost:3000/api/students/ICE20261
```

### `PATCH /api/students/[studentId]`
**Roles:** `admin`, `user`

Partially updates any editable student field (`sName`, `fName`, `mName`, `dob`, `gender`, `course`, `addFee`, `admissionDate`, `courseFee`, `depositFee`, `mob`, `address`, `courseDuration`).

```bash
curl -b cookies.txt -X PATCH http://localhost:3000/api/students/ICE20261 \
  -H "Content-Type: application/json" \
  -d '{ "mob": "9839998877", "courseDuration": "12 Months" }'
```

### `DELETE /api/students/[studentId]`
**Roles:** `admin` only

Deletes the student and cascades to linked `add_fee`, `installments`, and `student_attendance` rows.

```bash
curl -b cookies.txt -X DELETE http://localhost:3000/api/students/ICE20261
```

---

## 4. Fees (`/api/fees`)

### `GET /api/fees`
**Roles:** `admin`, `user`

Query parameters:
- `nextReceipt=true` — returns `{ "nextReceiptNo": 1003 }`
- `search` — matches `sName`, `studentId`, `course`, or numeric `receiptNo`
- `range` — `all` | `today` | `week` | `month` | `year`
- `page` / `pageSize` — pagination

Returns `{ records, total, page, pageSize, totalPages, summary, byCourse, byPaymentMode }`.

```bash
curl -b cookies.txt "http://localhost:3000/api/fees?range=month&page=1"
```

### `POST /api/fees`
**Roles:** `admin`, `user`

Atomically records a fee receipt in `add_fee`, increments `register_students.deposit_fee`, and distributes `feeAmt` FIFO across unpaid installments.

Required fields: `studentId`, `date` (`YYYY-MM-DD`), `feeAmt` (`> 0`).  
Optional fields: `receiptNo` (auto-incremented if omitted), `paymentMode` (`"Cash" | "UPI" | "Bank"`, default `"Cash"`), `submitBy`.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/fees \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "ICE20261",
    "date": "2026-12-02",
    "feeAmt": 2000,
    "paymentMode": "UPI",
    "submitBy": "AARAV SHARMA"
  }'
```

Response (`201`): `{ "fee": {...}, "student": {...}, "dueAmount": 5000 }`

---

## 5. Installments (`/api/installments`)

### `GET /api/installments`
**Roles:** `admin`, `user`

Query parameters:
- `search` — student name, ID, mobile, or course
- `status` — `All` | `Overdue` | `Current Due` | `Upcoming` | `Paid`
- `overdue` — `All` | `0` | `1` | `2` | `3` | `4+`
- `page` / `pageSize`

```bash
curl -b cookies.txt "http://localhost:3000/api/installments?status=Overdue&page=1"
```

---

## 6. Attendance Check-In & Check-Out (`/api/attendance`)

### `GET /api/attendance`
**Roles:** `admin`, `user`

Query parameters:
- `date` — `YYYY-MM-DD` (defaults to today)
- `studentId` — filter history for a specific student
- `state` — `all` | `checked_in` (active sessions where `checkOutAt` is `null`) | `checked_out`
- `status` — `ALL` | `PRESENT` | `LATE` | `HALF_DAY` | `ABSENT`
- `course` — course code or `All Courses`
- `search` — student ID, name, or mobile

```bash
curl -b cookies.txt "http://localhost:3000/api/attendance?date=2026-12-02&state=checked_in"
```

### `POST /api/attendance/check-in`
**Roles:** `admin`, `user`

Starts a check-in session for `studentId` on `date` (defaults to today). Rejects with `409` if an open session (`checkOutAt === null`) already exists for that student on that date.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/attendance/check-in \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "ICE20261",
    "batch": "Morning (07:30 - 10:30)",
    "status": "PRESENT",
    "notes": "System 04"
  }'
```

### `POST /api/attendance/check-out`
**Roles:** `admin`, `user`

Finds the student's latest open session on `date` (defaults to today), sets `checkOutAt` to now, and computes `durationMinutes`.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/attendance/check-out \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "ICE20261",
    "notes": "Completed lab assignment"
  }'
```

### `PATCH /api/attendance/[id]` and `DELETE /api/attendance/[id]`
**Roles:** `admin` only

Correct timestamps/status (`status`, `checkInAt` ISO datetime, `checkOutAt` ISO datetime or `null`, `batch`, `notes`) or delete a record.

```bash
curl -b cookies.txt -X PATCH http://localhost:3000/api/attendance/1 \
  -H "Content-Type: application/json" \
  -d '{ "status": "LATE", "notes": "Arrived 15 mins after batch start" }'
```

---

## 7. Expenses (`/api/expenses`)

### `GET /api/expenses`
**Roles:** `admin`, `user`

Query parameters: `month` (`all` or `1`–`12`), `category` (`all` or category name), `search`, `page`, `pageSize`.

```bash
curl -b cookies.txt "http://localhost:3000/api/expenses?month=12&category=Stationary"
```

### `POST /api/expenses`
**Roles:** `admin`, `user`

Required fields: `title`, `category`, `amount` (`> 0`), `date` (`YYYY-MM-DD`), `paymentMode` (`"Cash" | "UPI" | "Bank"`). Optional: `description`.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{
    "title": "A4 Paper Box",
    "category": "Stationary",
    "amount": 950,
    "date": "2026-12-02",
    "paymentMode": "Cash",
    "description": "5 reams for office printer"
  }'
```

### `DELETE /api/expenses/[id]`
**Roles:** `admin` only

```bash
curl -b cookies.txt -X DELETE http://localhost:3000/api/expenses/1
```

---

## 8. Dashboard & Reports

### `GET /api/dashboard`
**Roles:** `admin`, `user`

Query parameter: `range` (`today` | `weekly` | `monthly` | `3month` | `6month` | `yearly`, default `monthly`).

```bash
curl -b cookies.txt "http://localhost:3000/api/dashboard?range=monthly"
```

### `GET /api/reports`
**Roles:** `admin`, `user`

Query parameters: `from` (`YYYY-MM-DD`), `to` (`YYYY-MM-DD`). Returns `{ totals, students, fees, expenses, attendances }`.

```bash
curl -b cookies.txt "http://localhost:3000/api/reports?from=2026-12-01&to=2026-12-31"
```

---

## 9. Users & Role Management (`/api/users`)

**Roles:** `admin` only for all methods (`GET`, `POST`, `PATCH`).

- `GET /api/users` — lists all Better Auth accounts (`id`, `name`, `email`, `role`, `createdAt`).
- `POST /api/users` — creates a new user account (`name`, `email`, `password` min 6 chars, `role`: `"admin" | "user"`).
- `PATCH /api/users` — updates a user's role (`userId`, `role`: `"admin" | "user"`). Prevents removing your own admin role.

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Desk Operator",
    "email": "desk2@iceinstitute.in",
    "password": "DeskUser@123",
    "role": "user"
  }'
```
