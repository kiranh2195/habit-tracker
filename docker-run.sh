#!/bin/bash

# Habit Tracker - Docker Build and Run Script

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================"
echo "Habit Tracker - Docker Deployment"
echo -e "========================================${NC}"
echo ""

show_menu() {
    echo "Select an option:"
    echo "1. Build Docker image"
    echo "2. Run with Docker Compose"
    echo "3. Stop application"
    echo "4. View logs"
    echo "5. Rebuild and restart"
    echo "6. Clean up (remove containers and images)"
    echo "7. Backup database"
    echo "8. View container stats"
    echo "9. Exit"
    echo ""
}

build_image() {
    echo -e "${YELLOW}Building Docker image...${NC}"
    docker build -t habit-tracker:latest .
    echo -e "${GREEN}Build complete!${NC}"
    echo ""
    read -p "Press Enter to continue..."
}

run_app() {
    echo -e "${YELLOW}Starting Habit Tracker with Docker Compose...${NC}"
    docker-compose up -d
    echo ""
    echo -e "${GREEN}Application is starting...${NC}"
    echo -e "Access at: ${BLUE}http://localhost:8081${NC}"
    echo ""
    echo "Waiting for application to be ready..."
    sleep 10
    echo ""
    docker-compose ps
    echo ""
    read -p "Press Enter to continue..."
}

stop_app() {
    echo -e "${YELLOW}Stopping Habit Tracker...${NC}"
    docker-compose down
    echo -e "${GREEN}Application stopped.${NC}"
    echo ""
    read -p "Press Enter to continue..."
}

view_logs() {
    echo -e "${YELLOW}Showing logs (Press Ctrl+C to exit)...${NC}"
    echo ""
    docker-compose logs -f
}

rebuild_app() {
    echo -e "${YELLOW}Rebuilding and restarting...${NC}"
    docker-compose down
    docker-compose up -d --build
    echo ""
    echo -e "${GREEN}Application rebuilt and restarted!${NC}"
    echo -e "Access at: ${BLUE}http://localhost:8081${NC}"
    echo ""
    read -p "Press Enter to continue..."
}

cleanup() {
    echo ""
    echo -e "${RED}WARNING: This will remove all containers, images, and data!${NC}"
    read -p "Are you sure? (yes/no): " confirm
    if [ "$confirm" = "yes" ]; then
        echo ""
        echo -e "${YELLOW}Cleaning up...${NC}"
        docker-compose down -v
        docker rmi habit-tracker:latest 2>/dev/null
        echo ""
        echo -e "${GREEN}Cleanup complete!${NC}"
    else
        echo "Cleanup cancelled."
    fi
    echo ""
    read -p "Press Enter to continue..."
}

backup_db() {
    echo -e "${YELLOW}Creating database backup...${NC}"
    timestamp=$(date +%Y%m%d_%H%M%S)
    docker run --rm \
        -v habit-tracker_habit-data:/data \
        -v $(pwd):/backup \
        alpine tar czf /backup/habit-backup-${timestamp}.tar.gz -C /data .
    echo ""
    echo -e "${GREEN}Backup created: habit-backup-${timestamp}.tar.gz${NC}"
    echo ""
    read -p "Press Enter to continue..."
}

view_stats() {
    echo -e "${YELLOW}Container Statistics:${NC}"
    echo ""
    docker stats habit-tracker-app --no-stream
    echo ""
    echo -e "${YELLOW}Container Details:${NC}"
    docker ps --filter name=habit-tracker
    echo ""
    read -p "Press Enter to continue..."
}

# Main loop
while true; do
    clear
    echo -e "${BLUE}========================================"
    echo "Habit Tracker - Docker Deployment"
    echo -e "========================================${NC}"
    echo ""
    show_menu
    read -p "Enter your choice (1-9): " choice
    echo ""

    case $choice in
        1) build_image ;;
        2) run_app ;;
        3) stop_app ;;
        4) view_logs ;;
        5) rebuild_app ;;
        6) cleanup ;;
        7) backup_db ;;
        8) view_stats ;;
        9)
            echo -e "${GREEN}Exiting...${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}Invalid choice. Please try again.${NC}"
            sleep 2
            ;;
    esac
done

