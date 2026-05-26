# Answers to Technical Questions

## 1. How long did you spend on the coding test? What would you add to your solution if you had more time?

I spent about **4 to 5 hours** on the coding test.

The work included:
- ~45 minutes for planning the data model, reviewing the requirements, and outlining the page structure.
- ~2 hours implementing the PHP backend, database schema, and CRUD endpoints.
- ~1.5 hours building the frontend layout, slider behavior, mobile accordion, and admin interface.
- ~30 minutes for testing edge cases, fixing issues, and polishing the user flow.

If I had more time, I would add:
- **Authentication and authorization** so only authenticated users can make changes.
- **File upload support** for images with validation, storage handling, and responsive delivery.
- **Drag-and-drop ordering** or explicit reorder controls for slides and entry items.
- **Automated tests** for backend endpoints and key frontend flows.
- **Accessibility improvements** including keyboard navigation, focus states, and screen-reader labels.
- **Stronger validation and error handling** with clearer UI feedback.
- **Performance polish** such as asset optimization, caching headers, and a more robust deployment pipeline.

## 2. How would you track down a performance issue in production? Have you ever had to do this?

Yes, I have tracked down production performance issues.

My approach is:
1. **Confirm the problem** with metrics and monitoring dashboards.
   - Check response-time percentiles, error rates, and traffic patterns.
   - Verify whether the issue is isolated to specific routes or user actions.

2. **Isolate the layer** to determine if the bottleneck is frontend, backend, database, or infrastructure.
   - Use browser tools for frontend issues.
   - Review application logs and APM traces for backend timing.
   - Analyze slow queries and database metrics.
   - Inspect server health and resource usage.

3. **Measure and diagnose** the root cause.
   - Run `EXPLAIN` on slow SQL queries and identify missing indexes.
   - Look for repeated queries or N+1 patterns.
   - Profile application code with tools like Xdebug, Blackfire, or built-in profilers.
   - Assess network and external API call latency.

4. **Fix incrementally** and verify the improvement.
   - Apply focused changes, test in staging, then deploy.
   - Monitor production after deployment for regressions.

A real example: I once resolved a slow endpoint by identifying a high-traffic query that lacked a supporting index. After adding the index and validating the query plan, response times improved significantly, and I also added caching for repeated lookup operations.

## 3. Please describe yourself using JSON

```json
{
  "name": "Kartik Upadhayay",
  "role": "Full Stack Developer",
  "location": "Noida, India",
  "experience_years": 2.8,
  "summary": "Full Stack Developer with experience building SaaS, CRM, ERP, and HRMS solutions using Laravel, React.js, TypeScript, Java, Spring Boot, and MySQL.",
  "skills": {
    "languages": ["PHP", "JavaScript", "TypeScript", "Java", "SQL"],
    "frontend": ["React.js", "HTML", "CSS", "responsive design"],
    "backend": ["Laravel", "Spring Boot", "REST API design", "authentication"],
    "database": ["MySQL", "query optimization", "schema design"],
    "tools": ["Git", "npm", "Composer", "Postman", "VS Code"]
  },
  "experience": [
    "Built scalable APIs and admin workflows",
    "Implemented authentication and role-based access control",
    "Optimized backend performance and database queries",
    "Delivered responsive frontend user interfaces"
  ],
  "traits": ["reliable", "detail-oriented", "pragmatic", "collaborative"],
  "working_style": {
    "approach": "measure first, then iterate",
    "focus": "secure, maintainable, and performant solutions"
  }
}
```
