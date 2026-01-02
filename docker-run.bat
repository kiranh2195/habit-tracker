@echo off
REM Habit Tracker - Docker Build and Run Script for Windows

echo ========================================
echo Habit Tracker - Docker Deployment
echo ========================================
echo.

:menu
echo Select an option:
echo 1. Build Docker image
echo 2. Run with Docker Compose
echo 3. Stop application
echo 4. View logs
echo 5. Rebuild and restart
echo 6. Clean up (remove containers and images)
echo 7. Backup database
echo 8. Exit
echo.
set /p choice=Enter your choice (1-8):

if "%choice%"=="1" goto build
if "%choice%"=="2" goto run
if "%choice%"=="3" goto stop
if "%choice%"=="4" goto logs
if "%choice%"=="5" goto rebuild
if "%choice%"=="6" goto cleanup
if "%choice%"=="7" goto backup
if "%choice%"=="8" goto end

echo Invalid choice. Please try again.
echo.
goto menu

:build
echo.
echo Building Docker image...
docker build -t habit-tracker:latest .
echo.
echo Build complete!
echo.
pause
goto menu

:run
echo.
echo Starting Habit Tracker with Docker Compose...
docker-compose up -d
echo.
echo Application is starting...
echo Access at: http://localhost:8081
echo.
echo Waiting for application to be ready...
timeout /t 10 /nobreak >nul
echo.
docker-compose ps
echo.
pause
goto menu

:stop
echo.
echo Stopping Habit Tracker...
docker-compose down
echo.
echo Application stopped.
echo.
pause
goto menu

:logs
echo.
echo Showing logs (Press Ctrl+C to exit)...
echo.
docker-compose logs -f
pause
goto menu

:rebuild
echo.
echo Rebuilding and restarting...
docker-compose down
docker-compose up -d --build
echo.
echo Application rebuilt and restarted!
echo Access at: http://localhost:8081
echo.
pause
goto menu

:cleanup
echo.
echo WARNING: This will remove all containers, images, and data!
set /p confirm=Are you sure? (yes/no):
if /i "%confirm%"=="yes" (
    echo.
    echo Cleaning up...
    docker-compose down -v
    docker rmi habit-tracker:latest
    echo.
    echo Cleanup complete!
) else (
    echo Cleanup cancelled.
)
echo.
pause
goto menu

:backup
echo.
echo Creating database backup...
set timestamp=%date:~-4%%date:~-10,2%%date:~-7,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set timestamp=%timestamp: =0%
docker run --rm -v habit-tracker_habit-data:/data -v %cd%:/backup alpine tar czf /backup/habit-backup-%timestamp%.tar.gz -C /data .
echo.
echo Backup created: habit-backup-%timestamp%.tar.gz
echo.
pause
goto menu

:end
echo.
echo Exiting...
exit /b 0

