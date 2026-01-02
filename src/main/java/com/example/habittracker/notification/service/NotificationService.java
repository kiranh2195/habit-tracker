package com.example.habittracker.notification.service;

import com.example.habittracker.analytics.dto.WeeklySummaryDTO;
import com.example.habittracker.analytics.dto.MonthlySummaryDTO;
import com.example.habittracker.analytics.dto.YearlySummaryDTO;
import com.example.habittracker.analytics.service.AnalyticsService;
import com.example.habittracker.motivation.model.Quote;
import com.example.habittracker.motivation.service.QuoteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

/**
 * Service for sending email notifications
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final JavaMailSender mailSender;
    private final AnalyticsService analyticsService;
    private final QuoteService quoteService;

    @Value("${app.email.from}")
    private String fromEmail;

    @Value("${app.email.to:user@example.com}")
    private String toEmail;

    @Value("${app.email.enabled:false}")
    private boolean emailEnabled;

    /**
     * Send weekly report every Monday at 8 AM
     */
    @Scheduled(cron = "0 0 8 * * MON")
    public void sendWeeklyReport() {
        if (!emailEnabled) {
            log.info("Email notifications are disabled. Skipping weekly report.");
            return;
        }

        try {
            log.info("Sending weekly report");

            WeeklySummaryDTO summary = analyticsService.getWeeklySummary(LocalDate.now().minusWeeks(1));
            Quote quote = quoteService.getRandomQuote();

            String emailBody = buildWeeklyReportEmail(summary, quote);

            sendEmail("Weekly Habit Report", emailBody);
            log.info("Weekly report sent successfully");
        } catch (Exception e) {
            log.error("Error sending weekly report: ", e);
        }
    }

    /**
     * Send monthly report on the 1st of each month at 9 AM
     */
    @Scheduled(cron = "0 0 9 1 * *")
    public void sendMonthlyReport() {
        if (!emailEnabled) {
            log.info("Email notifications are disabled. Skipping monthly report.");
            return;
        }

        try {
            log.info("Sending monthly report");

            LocalDate lastMonth = LocalDate.now().minusMonths(1);
            MonthlySummaryDTO summary = analyticsService.getMonthlySummary(
                    lastMonth.getYear(), lastMonth.getMonthValue());
            Quote quote = quoteService.getRandomQuote();

            String emailBody = buildMonthlyReportEmail(summary, quote);

            sendEmail("Monthly Habit Report", emailBody);
            log.info("Monthly report sent successfully");
        } catch (Exception e) {
            log.error("Error sending monthly report: ", e);
        }
    }

    /**
     * Send yearly report on January 1st at 10 AM
     */
    @Scheduled(cron = "0 0 10 1 1 *")
    public void sendYearlyReport() {
        if (!emailEnabled) {
            log.info("Email notifications are disabled. Skipping yearly report.");
            return;
        }

        try {
            log.info("Sending yearly report");

            int lastYear = LocalDate.now().getYear() - 1;
            YearlySummaryDTO summary = analyticsService.getYearlySummary(lastYear);
            Quote quote = quoteService.getRandomQuote();

            String emailBody = buildYearlyReportEmail(summary, quote);

            sendEmail("Yearly Habit Report", emailBody);
            log.info("Yearly report sent successfully");
        } catch (Exception e) {
            log.error("Error sending yearly report: ", e);
        }
    }

    /**
     * Send email using JavaMailSender
     */
    private void sendEmail(String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(body);

        mailSender.send(message);
    }

    /**
     * Build weekly report email body
     */
    private String buildWeeklyReportEmail(WeeklySummaryDTO summary, Quote quote) {
        StringBuilder sb = new StringBuilder();
        sb.append("Weekly Habit Report\n");
        sb.append("===================\n\n");
        sb.append("Week: ").append(summary.getWeekStartDate()).append(" to ")
                .append(summary.getWeekEndDate()).append("\n\n");
        sb.append("Total Habits: ").append(summary.getTotalHabits()).append("\n");
        sb.append("Completed: ").append(summary.getCompletedCount()).append("\n");
        sb.append("Completion Rate: ").append(summary.getCompletionPercentage()).append("%\n\n");

        sb.append("Habit Performance:\n");
        summary.getHabitCompletionMap().forEach((habit, count) ->
                sb.append("  - ").append(habit).append(": ").append(count).append(" times\n"));

        sb.append("\n\nMotivational Quote:\n");
        sb.append("\"").append(quote.getText()).append("\"\n");
        sb.append("  - ").append(quote.getAuthor()).append("\n");

        return sb.toString();
    }

    /**
     * Build monthly report email body
     */
    private String buildMonthlyReportEmail(MonthlySummaryDTO summary, Quote quote) {
        StringBuilder sb = new StringBuilder();
        sb.append("Monthly Habit Report\n");
        sb.append("====================\n\n");
        sb.append("Month: ").append(summary.getMonth()).append("/").append(summary.getYear()).append("\n\n");
        sb.append("Total Habits: ").append(summary.getTotalHabits()).append("\n");
        sb.append("Completed: ").append(summary.getCompletedCount()).append("\n");
        sb.append("Completion Rate: ").append(summary.getCompletionPercentage()).append("%\n\n");

        sb.append("\nMotivational Quote:\n");
        sb.append("\"").append(quote.getText()).append("\"\n");
        sb.append("  - ").append(quote.getAuthor()).append("\n");

        return sb.toString();
    }

    /**
     * Build yearly report email body
     */
    private String buildYearlyReportEmail(YearlySummaryDTO summary, Quote quote) {
        StringBuilder sb = new StringBuilder();
        sb.append("Yearly Habit Report\n");
        sb.append("===================\n\n");
        sb.append("Year: ").append(summary.getYear()).append("\n\n");
        sb.append("Total Habits: ").append(summary.getTotalHabits()).append("\n");
        sb.append("Completed: ").append(summary.getCompletedCount()).append("\n");
        sb.append("Completion Rate: ").append(summary.getCompletionPercentage()).append("%\n\n");

        sb.append("Monthly Performance:\n");
        summary.getMonthlyCompletionMap().forEach((month, count) ->
                sb.append("  - ").append(month).append(": ").append(count).append("\n"));

        sb.append("\nHabit Performance:\n");
        summary.getHabitPerformanceMap().forEach((habit, percentage) ->
                sb.append("  - ").append(habit).append(": ").append(percentage).append("%\n"));

        sb.append("\n\nMotivational Quote:\n");
        sb.append("\"").append(quote.getText()).append("\"\n");
        sb.append("  - ").append(quote.getAuthor()).append("\n");

        return sb.toString();
    }

}

