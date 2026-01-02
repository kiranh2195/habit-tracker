# Habit Tracker

A production-ready Habit Tracker application built with Spring Boot and a modern responsive frontend.

## Features

### Core Functionality
- ✅ **Habit Management**: Create, update, delete, and manage habits
- ✅ **Daily Tracking**: Tick-based system for marking daily completions
- ✅ **Weekly Analytics**: View weekly performance with charts
- ✅ **Monthly Calendar**: Visual calendar showing daily completion rates
- ✅ **Yearly Dashboard**: Comprehensive yearly trends and heatmaps
- ✅ **Habit Streaks**: Track current and longest streaks
- ✅ **Motivational Quotes**: Inspirational quotes from Bhagavad Gita and Japanese philosophies
- ✅ **Email Reports**: Scheduled weekly, monthly, and yearly email summaries

### Technical Features
- 🚀 Spring Boot 3.2.1 with Java 17
- 📊 H2 Database with file persistence
- 🎨 Responsive UI with Bootstrap 5
- 📈 Interactive charts with Chart.js
- 📝 OpenAPI/Swagger documentation
- 🐳 Docker support for easy deployment
- 🔄 RESTful API design
- ✉️ Email notification system

## Tech Stack

**Backend:**
- Java 17
- Spring Boot 3.2.1
- Spring Data JPA
- Spring Mail
- H2 Database
- Lombok
- SpringDoc OpenAPI

**Frontend:**
- HTML5, CSS3, JavaScript
- Bootstrap 5
- Bootstrap Icons
- Chart.js

**DevOps:**
- Maven
- Docker
- Docker Compose

## Getting Started

### Prerequisites

- Java 17 or higher
- Maven 3.6+
- Docker (optional, for containerized deployment)

### Option 1: Docker Deployment (Recommended)

**Quick Start:**
```bash
docker-compose up -d
```

**Access the application:**
- http://localhost:8081

**For detailed Docker instructions, see:**
- [Docker Quick Start](DOCKER-QUICKSTART.md)
- [Complete Docker Guide](DOCKER.md)
- [Docker Cheat Sheet](DOCKER-CHEATSHEET.md)

**Interactive scripts:**
- Windows: `docker-run.bat`
- Linux/Mac: `./docker-run.sh`

### Option 2: Local Development

**Clone and build:**
- Java 17 or higher
- Maven 3.6+
- Docker (optional, for containerized deployment)

### Running Locally

1. **Clone the repository**
```powershell
cd C:\Development\habit-tracker
```

2. **Build the application**
```powershell
mvn clean package
```

3. **Run the application**
```powershell
mvn spring-boot:run
```

4. **Access the application**
- Main Application: http://localhost:8080
- H2 Console: http://localhost:8080/h2-console
- Swagger UI: http://localhost:8080/swagger-ui.html
- API Docs: http://localhost:8080/api-docs

### H2 Console Access
- JDBC URL: `jdbc:h2:file:./data/habittracker`
- Username: `sa`
- Password: (leave empty)

### Running with Docker

1. **Build the Docker image**
```powershell
docker build -t habit-tracker .
```

2. **Run with Docker Compose**
```powershell
docker-compose up -d
```

3. **Stop the application**
```powershell
docker-compose down
```

## Application Structure

```
habit-tracker/
├── src/
│   ├── main/
│   │   ├── java/com/example/habittracker/
│   │   │   ├── HabitTrackerApplication.java
│   │   │   ├── analytics/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   └── service/
│   │   │   ├── config/
│   │   │   ├── exception/
│   │   │   ├── habit/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── model/
│   │   │   │   ├── repository/
│   │   │   │   └── service/
│   │   │   ├── motivation/
│   │   │   │   ├── controller/
│   │   │   │   ├── model/
│   │   │   │   ├── repository/
│   │   │   │   └── service/
│   │   │   ├── notification/
│   │   │   │   └── service/
│   │   │   └── tracking/
│   │   │       ├── controller/
│   │   │       ├── dto/
│   │   │       ├── model/
│   │   │       ├── repository/
│   │   │       └── service/
│   │   └── resources/
│   │       ├── static/
│   │       │   ├── css/
│   │       │   │   └── style.css
│   │       │   ├── js/
│   │       │   │   ├── calendar.js
│   │       │   │   ├── charts.js
│   │       │   │   ├── habit-api.js
│   │       │   │   ├── quotes.js
│   │       │   │   └── tracking.js
│   │       │   ├── index.html
│   │       │   ├── daily.html
│   │       │   ├── weekly.html
│   │       │   ├── monthly.html
│   │       │   └── yearly.html
│   │       ├── application.yml
│   │       └── data.sql
│   └── test/
├── Dockerfile
├── docker-compose.yml
├── pom.xml
└── README.md
```

## API Endpoints

### Habits
- `GET /api/habits` - Get all habits
- `GET /api/habits/active` - Get active habits
- `GET /api/habits/{id}` - Get habit by ID
- `POST /api/habits` - Create new habit
- `PUT /api/habits/{id}` - Update habit
- `DELETE /api/habits/{id}` - Delete habit
- `PATCH /api/habits/{id}/toggle` - Toggle habit status

### Tracking
- `GET /api/tracking/daily?date={date}` - Get daily habits
- `POST /api/tracking/toggle?habitId={id}&date={date}` - Toggle completion
- `POST /api/tracking` - Update tracking
- `GET /api/tracking/habit/{habitId}` - Get habit history
- `GET /api/tracking/range?startDate={date}&endDate={date}` - Get range

### Analytics
- `GET /api/analytics/streaks` - Get habit streaks
- `GET /api/analytics/weekly?date={date}` - Get weekly summary
- `GET /api/analytics/monthly?year={year}&month={month}` - Get monthly summary
- `GET /api/analytics/yearly?year={year}` - Get yearly summary

### Quotes
- `GET /api/quotes/random` - Get random quote
- `GET /api/quotes` - Get all quotes

## Configuration

### Email Configuration
To enable email notifications, update `application.yml`:

```yaml
app:
  email:
    enabled: true
    from: your-email@gmail.com

spring:
  mail:
    username: your-email@gmail.com
    password: your-app-password
```

### Scheduled Email Reports
- **Weekly**: Every Monday at 8:00 AM
- **Monthly**: 1st of each month at 9:00 AM
- **Yearly**: January 1st at 10:00 AM

## Usage Guide

### 1. Create Habits
- Navigate to the home page
- Click "Add New Habit"
- Fill in habit details (name, description, start date, frequency)
- Click "Save Habit"

### 2. Track Daily Habits
- Go to the "Daily" page
- Select the date (defaults to today)
- Click the checkbox to mark habits as completed
- Progress bar updates automatically

### 3. View Analytics
- **Weekly**: See habits completed this week with bar charts
- **Monthly**: Calendar view with color-coded completion rates
- **Yearly**: Trends, performance charts, and heatmaps

### 4. Check Streaks
- View current and longest streaks on the home page
- Streaks update automatically based on daily completions

## Motivational Quotes

The application includes quotes from:
- **Bhagavad Gita**: Ancient wisdom on action and duty
- **Kaizen**: Japanese philosophy of continuous improvement
- **Ikigai**: Finding purpose and meaning
- **Shoshin**: Beginner's mind approach

## Development

### Building for Production
```powershell
mvn clean package -DskipTests
java -jar target/habit-tracker-1.0.0.jar
```

### Running Tests
```powershell
mvn test
```

### Database
The application uses H2 database with file persistence. Data is stored in `./data/habittracker.mv.db`.

## Troubleshooting

### Port Already in Use
If port 8080 is busy, change it in `application.yml`:
```yaml
server:
  port: 8081
```

### Database Issues
Delete the database file to start fresh:
```powershell
Remove-Item .\data\habittracker.mv.db
```

### Email Not Sending
1. Enable less secure apps or use app passwords for Gmail
2. Set `app.email.enabled: true` in `application.yml`
3. Configure correct SMTP settings

## Future Enhancements
- [ ] User authentication and multi-user support
- [ ] Mobile app (React Native / Flutter)
- [ ] Advanced analytics with ML predictions
- [ ] Social features (sharing achievements)
- [ ] Export data to CSV/PDF
- [ ] Dark mode theme
- [ ] Custom reminder times
- [ ] Habit categories and tags

## License
This project is open source and available under the MIT License.

## Author
Habit Tracker Team

## Support
For issues and questions, please open an issue on the project repository.

---

**Happy Habit Building! 🎯**

"# habit-tracker" 
