
# FHIR Clinical Dashboard — Frontend

The frontend is a React application for viewing and managing patient information using FHIR R4 resources. It is built with Vite and uses React Router for navigation, Material UI and Tailwind CSS for the interface, and Highcharts for clinical data visualizations.

## Tech Stack

- React
- Vite
- React Router
- Material UI (MUI)
- Tailwind CSS
- Highcharts React integration
- Moment.js
- Lucide React icons
- HAPI FHIR R4 public test server: https://hapi.fhir.org/baseR4

## Features

The application includes patient search and patient-focused views, including:

- Patient demographics and contact information
- Laboratory results and other observations
- Interactive observation selection and numeric result visualization
- Encounter history
- Medication information
- Practitioner information
- Patient notes stored through the application's Express API
- Patient file uploads and downloads through the application's Express API

The exact features available depend on the components and routes currently enabled in the application.

## Getting Started

### Prerequisites

- Node.js and npm
- The backend service running if you want to use patient notes or file-management features
- Access to the configured FHIR R4 server

### Install Dependencies

From the frontend project directory:

```bash
npm install
```

### Start the Development Server

```bash
npm run dev
```

Vite normally prints the local development URL in the terminal (commonly http://localhost:5173). Open that URL in your browser.

### Build for Production

```bash
npm run build
```

### Preview a Production Build

```bash
npm run preview
```

These commands assume the standard Vite scripts are present in the frontend package.json. If the scripts differ, use the commands defined there.

## Backend Connection

The frontend communicates with the Express backend for application-managed data such as notes and uploaded files. The current development API base URL used in the React components is:

```text
http://localhost:5000/api
```

If the backend runs on a different host or port, update the frontend API requests accordingly. A future improvement would be to move this URL into a Vite environment variable (for example, VITE_API_BASE_URL) rather than hardcoding it in components.

## FHIR Data

FHIR resources are retrieved from the HAPI FHIR R4 endpoint:

```text
https://hapi.fhir.org/baseR4
```

The application works with resources such as Patient, Observation, Encounter, MedicationRequest, and Practitioner. Patient-specific resources are associated through FHIR references, such as Observation.subject and Encounter.subject.

> The HAPI public server is useful for development and testing. Do not use it to store real patient information or other protected health information.

## Project Structure

A typical Vite/React layout for this project is:

```text
frontend/
├── public/
├── src/
│   ├── components/       # Shared UI components and modals
│   ├── pages/            # Patient and resource views
│   ├── App.jsx           # Application routes/layout (if located here)
│   └── main.jsx          # React entry point
├── index.html
├── package.json
└── README.md
```

Your actual directory names may differ; this diagram is illustrative.

## Notes

- Keep FHIR resource handling consistent with the R4 specification.
- FHIR search responses commonly return a Bundle; individual resources are found in Bundle.entry[].resource.
- Numeric gauge visualizations should use numeric observations with valueQuantity. Other value types (such as valueString or valueCodeableConcept) need a suitable non-gauge presentation.
- Do not commit secrets, credentials, or environment files containing sensitive values.


# FHIR Clinical Dashboard — Backend

The backend is an Express API that connects the React frontend to a PostgreSQL database. It stores application-managed patient notes and uploaded files. FHIR clinical resources are currently retrieved by the frontend from the HAPI FHIR R4 server.

## Tech Stack

- Node.js (use a version supported by the installed Prisma 8 release; Prisma 8 RC requires a recent Node.js release)
- Express 5
- PostgreSQL
- Prisma 8 RC contract-based ORM (@prisma/orm-postgres)
- Multer for multipart file uploads
- dotenv for environment configuration

## Responsibilities

The backend currently supports application data that is not stored as FHIR resources:

- Create, retrieve, and delete patient notes
- Retrieve patient file metadata
- Receive uploaded files using multipart/form-data
- Store file contents and metadata in PostgreSQL

The current database contract includes Note and File models. The File model stores the file name, size in bytes, binary data, patient ID, and practitioner ID. The Note model stores the note message, patient ID, practitioner ID, and creation timestamp.

## Getting Started

### Prerequisites

- Node.js version compatible with the Prisma 8 RC version installed in this project
- npm
- PostgreSQL
- A PostgreSQL database created for the application

### Install Dependencies

From the backend project directory:

```bash
npm install
```

### Configure Environment Variables

Create a .env file in the backend directory and provide the PostgreSQL connection string:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/DATABASE_NAME"
```

Replace the placeholders with your local PostgreSQL username, password, and database name. Do not commit .env to source control.

### Start the API

The Express application has been run on port 5000 during development. Start it using the entry point configured by the project. If app.js is the backend entry point and there is no start script, run:

```bash
node app.js
```

The API is then available at:

```text
http://localhost:5000
```

If a start or dev script is added to package.json, use that script instead.

## API Routes

The routes currently used by the application include:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/notes/:patientId | Retrieve notes for a patient |
| POST | /api/notes/create | Create a patient note |
| POST | /api/note/:noteId/delete | Delete a note |
| GET | /api/files/:patientId | Retrieve file records for a patient |
| POST | /api/files/upload | Upload a file for a patient |
| POST | /api/file/:fileId/delete | Delete a file record, if enabled in the current router |

File upload requests use multipart/form-data. The uploaded file field is named file, matching the Multer configuration upload.single('file'). The request also includes patientId and practitionerId fields.

## Database and Prisma 8

This project uses the Prisma 8 RC contract-based ORM workflow rather than the older Prisma Client workflow. The database contract is defined in the Prisma contract schema (currently contract.prisma) and emitted to the generated contract JSON used by the runtime.

The runtime setup imports the generated contract and initializes the PostgreSQL ORM. The application connects using DATABASE_URL during server startup.

### Contract and Migration Workflow

The Prisma 8 RC workflow differs from the older prisma migrate dev workflow. The general contract/migration steps used by this project are:

```bash
npx prisma contract emit
npx prisma migration status
```

If Prisma reports that a migration plan is needed, follow the exact plan and commands printed by the installed CLI, then apply the migration using the Prisma 8 command it specifies (for example, prisma db migrate). Do not use prisma migrate dev with Prisma 8.

If the database already matches the current contract but its migration marker is missing or out of sync, inspect the status output before deciding whether prisma db sign is appropriate. Signing marks the current database state; it does not add missing columns or otherwise update the schema. If the database does not match the contract, create and apply the required migration instead.

## File Storage

Uploaded files are stored in PostgreSQL as binary data (Bytes). The fileSize field stores the original size in bytes. Convert bytes to KB or MB only when displaying the size in the frontend.

For performance, file-list responses should return metadata without the binary data field. File contents can then be retrieved only when a user requests a download. If the current API returns file data as part of the list response, consider separating metadata retrieval from file download as the application grows.

## Suggested Project Structure

The backend has used a structure similar to:

```text
server/
├── controllers/
│   └── apiController.js
├── routes/
│   └── apiRoutes.js
├── src/
│   └── prisma/
│       ├── db.js
│       ├── contract.prisma
│       └── contract.json
├── app.js
├── prisma.config.ts
├── package.json
├── .env                 # local only; do not commit
└── README.md
```

Adjust this diagram to match the actual repository layout if files are organized differently.

## Development and Security Notes

- Keep .env, database credentials, and other secrets out of source control.
- Validate uploaded files, enforce file-size limits, and verify that the authenticated user is authorized to access the associated patient record.
- Do not expose binary file contents in list endpoints unless the UI needs them.
- Configure CORS to allow only the frontend origins required by the deployment.
- Add authentication and authorization before using this API with real patient information.
- The current local development setup is not, by itself, a production-ready or HIPAA-compliant deployment.
