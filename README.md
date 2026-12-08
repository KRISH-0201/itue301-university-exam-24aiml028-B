# MediSlot Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)

## Tech Stack
- **Frontend:** React (Vite), React Router DOM
- **Backend:** Express.js, Mongoose, JWT (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `EventEmitter`
- **Database:** MongoDB

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/medislot` (or update `MONGO_URI` in `backend/.env` with your MongoDB Atlas URI).

Seed initial doctors and a doctor account:
```bash
cd backend
npm install
cp .env.example .env
npm run seed
```

### 2. Backend
```bash
cd backend
npm start
# or: node server.js
```
The backend runs on `http://localhost:5000` by default.

### 3. Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
The frontend runs on `http://localhost:5173`.

---

## Richardson Maturity Model (Task 3)
This API reaches **Level 2** of the Richardson Maturity Model.
It exposes distinct resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia controls.

---

## Bundle Size Comparison (Task 2)
| Build Configuration | Main JS Bundle Size | DoctorPanel Chunk |
|---|---|---|
| Before `React.lazy` (eager import) | *(Record from `npm run build`)* | Included in main bundle |
| After `React.lazy` + `Suspense` | *(Record from `npm run build`)* | Separate `DoctorPanel-*.js` chunk |

---

## Cache Response-Time Evidence (Task 5)
| Request | `X-Cache` Header | Response Time (ms) |
|---|---|---|
| GET `/api/v1/doctors` #1 | MISS | *(Record in Postman)* |
| GET `/api/v1/doctors` #2 | MISS | *(Record in Postman)* |
| GET `/api/v1/doctors` #3 | MISS | *(Record in Postman)* |
| **Average MISS** | — | *(Average)* |
| GET `/api/v1/doctors` #4 | HIT | *(Record in Postman)* |
| GET `/api/v1/doctors` #5 | HIT | *(Record in Postman)* |
| GET `/api/v1/doctors` #6 | HIT | *(Record in Postman)* |
| **Average HIT** | — | *(Average)* |

*Interpretation:* Cache hits avoid MongoDB query and network round-trip overhead, serving the doctor list from in-memory `node-cache` in a fraction of the MISS latency.

---

## Scaling Analysis (Task 5d)
Running 3 backend instances behind a load balancer breaks stateful in-process components:
1. **`node-cache`:** Each instance maintains its own isolated memory, so invalidating `doctors:all` on one instance leaves stale data on the other two; replace it with a shared external cache such as **Redis**.
2. **In-process `EventEmitter`:** Events emitted on one instance are only handled in that process and are lost if the process crashes; replace it with a distributed message broker/queue such as **RabbitMQ**, **Redis Pub/Sub / Streams**, or **BullMQ**.
3. **Slot-clash check:** A read-then-write `findOne` followed by `create` across different instances can race and allow double-booking; enforce a **MongoDB partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` (or a distributed lock) so the database atomically rejects concurrent duplicates. Keeping all state in shared external stores (MongoDB, Redis, queue) preserves **stateless service design** so any instance can handle any request.
