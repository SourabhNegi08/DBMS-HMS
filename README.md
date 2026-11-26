# Hospital Management System (MCA DBMS Mini Project)

## Technology
- Frontend: HTML, CSS, JavaScript
- Backend/API: Node.js + Express
- Database: MySQL

## 1. Import the database
1. Open MySQL Workbench and connect to your local MySQL Server.
2. Open `database/hospital.sql`.
3. Execute the whole script (lightning button).
4. Confirm that `hospital_management` appears in SCHEMAS.

## 2. Configure backend
1. Open the `backend` folder in VS Code terminal:
   `cd backend`
2. Install dependencies:
   `npm install`
3. Copy `.env.example` to a new file named `.env`.
4. Edit `.env` and enter your MySQL password:
   `DB_HOST=localhost`
   `DB_USER=root`
   `DB_PASSWORD=your_actual_mysql_password`
   `DB_NAME=hospital_management`
   `PORT=5000`
5. Start the server:
   `npm start`
6. Keep this terminal running. You should see:
   `Hospital Management System running at http://localhost:5000`

## 3. Open the application
Open this address in your browser:
http://localhost:5000

Do not open index.html directly and do not use Live Server for this setup. Express serves the frontend and API from the same local address.

## 4. Test
- Open Dashboard.
- Add a patient.
- Add a doctor and choose a department ID (for example, 1).
- Add an appointment using an existing patient ID and doctor ID.
- Add a bill using an existing patient ID.
- Check the records in MySQL Workbench with:
  `USE hospital_management;`
  `SELECT * FROM patients;`
  `SELECT * FROM doctors;`
  `SELECT * FROM appointments;`
  `SELECT * FROM bills;`

## Notes
- This is a learning/demo project. Do not enter real patient medical or personal information.
- The app has no login/authentication and is not suitable for real hospital use.
- The backend uses parameterized values for SQL operations. Table and column names are fixed in the project code.
- If you delete a patient or doctor, related appointment/bill rows may also be deleted due to the foreign-key rules in the SQL schema.
