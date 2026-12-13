# Campus AV & Equipment Loans

**Author:** Laila Davis Webb  
**Course:** Emerging Web Technologies  
**Project:** Project 2

## Project Overview

Campus AV & Equipment Loans is a web application designed to
replace Mohawk College's existing manual, spreadsheet-based
equipment loan process.

The application allows requesters to browse equipment, submit
loan requests and track their status without needing an account.
Coordinators can review and manage requests, while Depot Staff
are responsible for recording equipment pickups and returns.

The purpose of this application is to make the equipment loan
process more organized, accessible and easier to manage while
maintaining the responsibilities of each role.

## Technologies Used

- Next.js (App Router)
- React
- TypeScript
- JavaScript
- SQLite
- CSS Modules
- NextAuth
- bcryptjs
- Git and GitHub

## Application Features

### Requester

- Browse the equipment catalogue.
- Submit equipment loan requests without an account.
- Receive a unique tracking number.
- Track the status of a loan request.
- Modify the requested dates of a pending loan.
- Request date changes or extensions for eligible loans.
- View approval, denial, pickup and return information.

### Coordinator

- Log in using a Coordinator account.
- Review, approve or deny equipment loan requests.
- Provide a reason when denying a request.
- Prevent overlapping equipment bookings.
- Review and approve or deny date changes and extensions.
- Filter and sort equipment loan requests.
- Enable or disable the public REST API endpoints.

### Depot Staff

- Log in using a Depot Staff account.
- View approved and active equipment loans.
- Record equipment pickups and returns.
- Record additional notes when returning equipment.
- Identify overdue equipment.
- Prevent equipment pickup before the approved start date.
- Filter and sort equipment loans.

## Installation and Setup

### Before Getting Started

Before running the application for the first time, ensure the following software is installed on your computer:

- Node.js (version 22 LTS recommended): https://nodejs.org/
- Visual Studio Code: https://code.visualstudio.com/
- A web browser, such as Google Chrome or Microsoft Edge.

Installing Node.js will also install npm, which is required to install the application's dependencies.

You do not need to install SQLite separately.

### 1. Open the Project

1. Right-click the downloaded ZIP file and select **Extract All**.
2. Open Visual Studio Code.
3. Select **File > Open Folder**.
4. Select the extracted project folder containing `package.json` and `initdb.js`.
5. From the top menu in Visual Studio Code, select **Terminal > New Terminal**.

The terminal will appear at the bottom of the window. All commands provided in the following steps should be entered into this terminal. Press Enter after entering each command.

### 2. Install Dependencies

Run the following command:

```bash
npm install
```

### 3. Initialize the Database

Run the database initialization script:

```bash
node initdb.js
```

This script creates the SQLite database and its required tables,
inserts the starting equipment, creates the staff test accounts
and enables the REST API by default.

Only run this script during the initial setup, as running it again may reset existing application data.

### 4. Configure Environment Variables

The application requires a security key to manage staff login sessions.

1. In Visual Studio Code, locate the Explorer panel on the left.
2. Right-click the main project folder and select **New File**.
3. Name the file `.env.local`.
4. Enter the following command into the terminal:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

5. Copy the randomly generated value displayed in the terminal.
6. Add the following two lines to the `.env.local` file:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_generated_secret
```

7. Replace `your_generated_secret` with the value copied from the terminal.
8. Save the file by pressing Ctrl + S.

This step only needs to be completed during the initial setup.

### 5. Run the Application

Start the development server:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:3000

## Staff Test Accounts

The following accounts are created when the database
initialization script is executed.

| Role | Email | Password |
|------|-------|----------|
| Coordinator | coordinator@example.com | Coordinator123 |
| Depot Staff | depot@example.com | Depot123 |

Staff members can log in at:

http://localhost:3000/login

Requesters do not require an account.

These accounts are intended for local testing and demonstration.

## Quick User Guide

### Submitting an Equipment Request

1. Open the application in your web browser.
2. Navigate to the equipment catalogue.
3. Select the equipment you would like to borrow.
4. Complete the request form with your information, requested dates and purpose.
5. Submit the request and save the tracking number provided.
6. Use the request tracking page to check for updates.

### Reviewing Equipment Requests (Coordinator)

1. Log in using the Coordinator account.
2. Open the Coordinator dashboard.
3. Review the pending equipment requests.
4. Select Approve or Deny based on equipment availability and the request details.
5. If denying a request, provide a reason.
6. Review any pending date changes or extension requests as needed.

The dashboard also allows you to filter requests and sort them by clicking the table headings.

### Managing Equipment Pickups and Returns (Depot Staff)

1. Log in using the Depot Staff account.
2. Open the Depot dashboard.
3. Locate the approved equipment loan.
4. Select Record Pickup when the requester collects the equipment.
5. Select Record Return when the equipment is returned.
6. Enter any relevant return notes.

Overdue equipment is identified automatically on the dashboard.

### Closing and Restarting the Application

To stop the application, return to the terminal in Visual Studio Code and press Ctrl + C.

To start the application again, open the project folder and run:

```bash
npm run dev
```

Then visit http://localhost:3000 in your browser.

You do not need to reinstall the dependencies or initialize the database each time you start the application.

## REST API Endpoints

The application includes two read-only REST API endpoints
that provide equipment information in JSON format.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/equipment | Returns all equipment |
| GET | /api/equipment/search?name=Camera | Searches equipment by name |

Example URLs:

- http://localhost:3000/api/equipment
- http://localhost:3000/api/equipment/search?name=Camera

The Coordinator can enable or disable both endpoints through
the REST API Settings section of the Coordinator dashboard.

When disabled, both endpoints return an HTTP 503 response
instead of returning equipment information.

## Database Structure

The application uses five SQLite tables:

- Equipment: Stores the equipment catalogue.
- LoanRequests: Stores equipment loan requests and their status.
- RequestAmendments: Stores requested date changes and extensions.
- Users: Stores staff accounts, hashed passwords and roles.
- Settings: Stores application-wide settings, including API access.

## Production Build

To create and run a production build:

```bash
npm run build
npm start
```

Ensure the database and environment variables have been
configured before creating the production build.

## Version Control

Git and GitHub were used throughout the development of this
project to track progress, document changes and maintain a
history of the application's development.

Repository:
https://github.com/LailaRaww/Campus-Equiment-Loans
