import { SystemDesignQuestion } from "@/types";

// ─────────────────────────────────────────────────────────────────────
// System Design Interview Question Bank
// 3 Free (Junior) + 15 Mid + 50 Senior + 35 Expert = 103 total
// ─────────────────────────────────────────────────────────────────────

const q = (id: string, title: string, difficulty: SystemDesignQuestion['difficulty'], plan: SystemDesignQuestion['plan'], prompt: string, deep_dive_focus: string, expected_scale: string, target_companies: string[], tags: string[]): SystemDesignQuestion => ({
    id, title, difficulty, plan, prompt, deep_dive_focus, expected_scale, target_companies, tags,
});

export const SYSTEM_DESIGN_QUESTIONS: SystemDesignQuestion[] = [

    // ══════════════════════════════════════════════════════════════════
    // FREE PLAN — Junior (3 questions)
    // ══════════════════════════════════════════════════════════════════
    q("free-todo-app", "To-Do List Application", "junior", "free",
        "Design a simple to-do list application.\nRequirements:\n- Create, read, update, delete tasks\n- Mark tasks as complete\n- Basic user authentication\n- Persist data across sessions",
        "Database schema design for tasks and users",
        "10K users, 100K tasks, 100 req/sec",
        ["General"], ["crud", "database", "authentication"]),

    q("free-blog-platform", "Simple Blog Platform", "junior", "free",
        "Design a basic blogging platform.\nRequirements:\n- Users can write and publish blog posts\n- Posts support rich text and images\n- Readers can leave comments\n- Basic search by title",
        "Image storage strategy and comment moderation",
        "50K users, 500K posts, 1K req/sec",
        ["General"], ["crud", "object-storage", "search"]),

    q("free-chat-room", "Public Chat Room", "junior", "free",
        "Design a simple real-time chat room application.\nRequirements:\n- Users join a shared chat room with a username\n- Messages appear in real-time for all users\n- Show online user count\n- Message history (last 100 messages)",
        "WebSocket connection management and message broadcasting",
        "1K concurrent users, 10 msg/sec",
        ["General"], ["websocket", "real-time", "database"]),

    // ══════════════════════════════════════════════════════════════════
    // PREMIUM — Mid Level (15 questions)
    // ══════════════════════════════════════════════════════════════════
    q("url-shortener", "URL Shortener (Bitly)", "mid", "premium",
        "Design a URL shortening service like Bitly.\nRequirements:\n- Shorten long URLs to short aliases\n- Redirect from short URL to original\n- Track click statistics\n- Custom aliases (optional)",
        "Hash generation strategy and collision handling",
        "100M URLs, 10B redirects/day, read:write ~100:1",
        ["Amazon", "Google", "Meta"], ["hashing", "caching", "database", "cdn"]),

    q("pastebin", "Pastebin / Code Sharing", "mid", "premium",
        "Design a text/code sharing service like Pastebin.\nRequirements:\n- Create pastes up to 10MB\n- Public or private pastes\n- Optional expiry time\n- Unique link per paste",
        "Object storage for large blobs vs database rows",
        "1M pastes/day, 10M views/day, avg paste 100KB",
        ["GitHub", "Atlassian"], ["object-storage", "database", "cdn"]),

    q("rate-limiter", "Distributed Rate Limiter", "mid", "premium",
        "Design a distributed rate limiting system for APIs.\nRequirements:\n- Limit requests per user/IP (configurable)\n- Multiple algorithms support\n- Work across API gateway instances\n- <5ms latency impact",
        "Sliding window vs token bucket with Redis",
        "10K gateway nodes, 1M req/sec aggregate",
        ["Stripe", "Cloudflare", "AWS"], ["redis", "distributed-systems", "algorithms"]),

    q("key-value-store", "Distributed Key-Value Store", "mid", "premium",
        "Design a distributed key-value store like Redis.\nRequirements:\n- Get/Set/Delete on string keys\n- Horizontal scalability\n- High availability\n- Configurable consistency",
        "Consistent hashing for partitioning and replication",
        "10TB data, 100K ops/sec, <10ms p99",
        ["Amazon", "Google"], ["consistent-hashing", "replication", "cap-theorem"]),

    q("web-crawler", "Web Crawler", "mid", "premium",
        "Design a scalable web crawler.\nRequirements:\n- Crawl billions of pages\n- Avoid duplicates\n- Respect robots.txt\n- Store content for indexing",
        "URL frontier management and politeness control",
        "1B pages, 1M pages/day, 500TB storage",
        ["Google", "Bing"], ["queue", "distributed-systems", "deduplication"]),

    q("leaderboard", "Real-Time Gaming Leaderboard", "mid", "premium",
        "Design a global leaderboard for an online game.\nRequirements:\n- Update scores in real-time\n- Show top 100 and player's rank\n- Support multiple game modes\n- Handle ties",
        "Redis sorted sets vs database-backed ranking",
        "10M players, 50K score updates/sec",
        ["Riot Games", "Supercell"], ["redis", "real-time", "caching"]),

    q("file-upload", "Large File Upload Service", "mid", "premium",
        "Design a service for uploading large files (up to 5GB).\nRequirements:\n- Resumable uploads\n- Progress tracking\n- Virus scanning\n- Multiple storage backends",
        "Multipart upload with chunk checksums",
        "1M uploads/day, avg 500MB, peak 100K concurrent",
        ["Dropbox", "Google Drive"], ["object-storage", "chunking", "queue"]),

    q("url-crawler-analytics", "Website Analytics (like Google Analytics)", "mid", "premium",
        "Design a website analytics tracking system.\nRequirements:\n- Track page views, sessions, unique visitors\n- Real-time dashboard\n- Historical reports\n- Lightweight tracking script (<5KB)",
        "Event ingestion pipeline and time-series aggregation",
        "1M websites, 10B events/day, <1s real-time lag",
        ["Google", "Amplitude"], ["streaming", "time-series", "aggregation"]),

    q("email-service", "Transactional Email Service", "mid", "premium",
        "Design a transactional email sending service.\nRequirements:\n- Send emails via API (with templates)\n- Track delivery, opens, clicks\n- Bounce and complaint handling\n- Rate limiting per customer",
        "Email queue management and delivery retry with exponential backoff",
        "100M emails/day, <30s delivery SLA",
        ["SendGrid", "Mailgun"], ["queue", "retry", "webhook"]),

    q("image-resize", "On-the-fly Image Resizing CDN", "mid", "premium",
        "Design an image transformation service.\nRequirements:\n- Resize/crop/format images via URL params\n- Cache transformed images at edge\n- Support WebP, AVIF auto-detection\n- Handle originals up to 50MB",
        "CDN cache key design and origin shield strategy",
        "1B image requests/day, 50TB origin storage",
        ["Cloudinary", "Imgix"], ["cdn", "caching", "image-processing"]),

    q("feature-flags", "Feature Flag System", "mid", "premium",
        "Design a feature flag management system.\nRequirements:\n- Toggle features per user/segment/percentage\n- Near-instant flag propagation\n- Flag evaluation <1ms client-side\n- Audit log of changes",
        "Client-side SDK architecture with SSE/polling for flag updates",
        "10K flags, 1M evaluations/sec, <100ms propagation",
        ["LaunchDarkly", "Flagsmith"], ["caching", "real-time", "sdk"]),

    q("short-video", "Short-Form Video Feed (TikTok)", "mid", "premium",
        "Design a short-form video feed.\nRequirements:\n- Upload 15-60 second videos\n- Infinite scroll feed with recommendations\n- Like, comment, share\n- Video transcoding to multiple resolutions",
        "Recommendation algorithm integration with content moderation pipeline",
        "500M DAU, 1M uploads/day, 100M views/day",
        ["TikTok", "Instagram", "YouTube"], ["cdn", "recommendation", "transcoding"]),

    q("calendar", "Shared Calendar System", "mid", "premium",
        "Design a shared calendar application.\nRequirements:\n- Create events with recurrence rules\n- Invite attendees and track RSVPs\n- Timezone handling\n- Find available time slots across users",
        "Recurring event expansion and timezone-aware querying",
        "100M users, 1B events, 10K availability queries/sec",
        ["Google", "Microsoft"], ["database", "timezone", "search"]),

    q("link-preview", "Link Preview / OG Metadata Service", "mid", "premium",
        "Design a service that generates link previews.\nRequirements:\n- Fetch and parse Open Graph metadata\n- Cache results with TTL\n- Handle timeouts and malicious URLs\n- Rate limiting",
        "Headless browser rendering for JS-heavy pages vs simple HTML parsing",
        "10M preview requests/day, <2s response time",
        ["Slack", "Discord", "Twitter"], ["caching", "scraping", "security"]),

    // ══════════════════════════════════════════════════════════════════
    // PREMIUM — Senior Level (50 questions) — Part 1 (25)
    // ══════════════════════════════════════════════════════════════════
    q("twitter-feed", "Twitter / X Timeline Feed", "senior", "premium",
        "Design Twitter's news feed system.\nRequirements:\n- Post tweets (280 chars + media)\n- Follow/unfollow users\n- Home timeline (reverse chronological)\n- Handle celebrity accounts (10M+ followers)\n- Real-time updates",
        "Fan-out on write vs read for celebrity accounts (hybrid)",
        "300M MAU, 500M tweets/day, 600M timeline reads/day",
        ["Twitter/X", "Meta", "LinkedIn"], ["feed-generation", "fan-out", "caching"]),

    q("whatsapp", "WhatsApp Messenger", "senior", "premium",
        "Design a real-time chat application.\nRequirements:\n- 1:1 and group messaging (256 members)\n- At-least-once delivery guarantee\n- Online/offline presence\n- Read receipts\n- Media sharing",
        "WebSocket management at scale and message delivery guarantees",
        "2B MAU, 100B messages/day",
        ["Meta", "Telegram"], ["websocket", "message-queue", "consistency"]),

    q("youtube", "YouTube / Video Streaming", "senior", "premium",
        "Design a video streaming platform.\nRequirements:\n- Upload and transcode to multiple resolutions\n- Adaptive bitrate streaming\n- Content recommendation\n- Search and analytics",
        "Video transcoding pipeline and CDN strategy",
        "2B MAU, 500hr uploaded/min, 1B hours watched/day",
        ["Google", "Netflix"], ["cdn", "transcoding", "recommendation"]),

    q("uber-location", "Uber Real-Time Location Tracking", "senior", "premium",
        "Design Uber's driver location tracking and matching.\nRequirements:\n- GPS updates every 5 seconds\n- Show nearby drivers on map\n- Match rider to nearest driver\n- ETA calculation",
        "Geospatial indexing with Redis GEOSEARCH",
        "10M active drivers, 20M rides/day, 2M writes/sec",
        ["Uber", "Lyft", "DoorDash"], ["geospatial", "redis", "websocket"]),

    q("notification-system", "Push Notification System", "senior", "premium",
        "Design a notification delivery system.\nRequirements:\n- Push (iOS/Android/Web), email, SMS\n- Priority levels\n- User preferences and quiet hours\n- Delivery guarantees with retry\n- Templates and personalization",
        "Message routing architecture with Redis user-preference caching",
        "50M DAU, 1B notifications/day",
        ["Amazon", "Twilio", "Firebase"], ["message-queue", "kafka", "fan-out"]),

    q("search-autocomplete", "Search Autocomplete", "senior", "premium",
        "Design search autocomplete like Google's.\nRequirements:\n- Top 5-10 suggestions as user types\n- Personalized results\n- <100ms response time\n- Multi-language support\n- Trending updates",
        "Trie vs aggregated prefix table at scale",
        "10B searches/day, 15ms p99, 100M unique queries/day",
        ["Google", "Amazon"], ["trie", "caching", "search"]),

    q("dropbox", "Dropbox / File Sync", "senior", "premium",
        "Design file storage and sync service.\nRequirements:\n- Upload, download, sync across devices\n- Conflict resolution for concurrent edits\n- Sharing and collaboration\n- Version history (30 versions)\n- Offline access",
        "Delta sync with block-level deduplication",
        "500M users, 200M DAU, 1 exabyte storage",
        ["Dropbox", "Google Drive"], ["object-storage", "sync", "chunking"]),

    q("hotel-booking", "Hotel Booking System", "senior", "premium",
        "Design a hotel booking system.\nRequirements:\n- Search by location, dates, amenities\n- Double-booking prevention\n- Payment processing\n- Cancellation policies\n- Reviews and ratings",
        "Race condition prevention with optimistic/pessimistic locking",
        "500M users, 2M hotels, 10M bookings/day",
        ["Booking.com", "Airbnb"], ["transactions", "distributed-locking", "search"]),

    q("instagram", "Instagram Photo Sharing", "senior", "premium",
        "Design Instagram's photo sharing platform.\nRequirements:\n- Photo/video upload with filters\n- Follow relationships\n- Ranked home feed\n- Like, comment, share\n- Stories (24hr ephemeral)\n- Explore page",
        "ML-based feed ranking pipeline and feature store",
        "2B MAU, 100M photos/day, 4B feed refreshes/day",
        ["Meta", "Pinterest", "Snap"], ["cdn", "recommendation", "feed-generation"]),

    q("stock-ticker", "Real-Time Stock Price System", "senior", "premium",
        "Design a real-time stock price aggregation system.\nRequirements:\n- Ingest feeds from multiple exchanges\n- Sub-second quote updates\n- 5-year historical data\n- Technical indicators\n- Price threshold alerts",
        "Time-series DB selection and event streaming",
        "50K stocks, 1M updates/sec, 10M concurrent users",
        ["Bloomberg", "Robinhood"], ["time-series", "streaming", "kafka"]),

    q("food-delivery", "Food Delivery Platform (Uber Eats)", "senior", "premium",
        "Design a food delivery platform.\nRequirements:\n- Restaurant search by location and cuisine\n- Real-time order tracking\n- Driver assignment and routing\n- Menu management\n- Rating system",
        "Order state machine and real-time delivery tracking",
        "50M users, 10M orders/day, 500K restaurants",
        ["Uber Eats", "DoorDash", "Deliveroo"], ["geospatial", "state-machine", "real-time"]),

    q("spotify", "Music Streaming Service", "senior", "premium",
        "Design a music streaming platform.\nRequirements:\n- Stream songs with adaptive quality\n- Create and share playlists\n- Personalized recommendations\n- Offline downloads\n- Lyrics sync",
        "Audio codec streaming and recommendation engine",
        "400M MAU, 80M songs, 4B streams/day",
        ["Spotify", "Apple Music"], ["cdn", "streaming", "recommendation"]),

    q("slack-workspace", "Slack / Team Communication", "senior", "premium",
        "Design a team communication platform.\nRequirements:\n- Channels (public/private)\n- Direct messages and threads\n- File sharing\n- Search across all messages\n- App integrations / webhooks",
        "Message search indexing and real-time sync across devices",
        "20M DAU, 1.5B messages/day, 10K workspaces with 10K+ users",
        ["Slack", "Microsoft Teams", "Discord"], ["websocket", "search", "real-time"]),

    q("ecommerce-cart", "E-Commerce Shopping Cart & Checkout", "senior", "premium",
        "Design the shopping cart and checkout system for an e-commerce platform.\nRequirements:\n- Cart persistence across sessions\n- Inventory reservation during checkout\n- Multiple payment methods\n- Order confirmation and tracking\n- Coupon/voucher system",
        "Distributed inventory reservation with timeout release",
        "100M users, 5M orders/day, 500K concurrent carts",
        ["Amazon", "Shopify"], ["transactions", "distributed-locking", "payment"]),

    q("social-graph", "Social Graph Service", "senior", "premium",
        "Design a social graph service for follow/friend relationships.\nRequirements:\n- Follow/unfollow and friend requests\n- Mutual friends and friend suggestions\n- Block/report functionality\n- Graph traversal for recommendations\n- Privacy settings",
        "Graph database vs adjacency list in relational DB",
        "2B users, 200B edges, 100K queries/sec",
        ["Meta", "LinkedIn", "Twitter"], ["graph-database", "caching", "recommendations"]),

    q("event-ticketing", "Event Ticketing System (Ticketmaster)", "senior", "premium",
        "Design an event ticketing platform.\nRequirements:\n- Browse and search events\n- Seat selection with real-time availability\n- Queue system for high-demand events\n- Payment processing\n- Digital ticket delivery with QR codes",
        "Virtual queue and seat locking strategy for flash sales",
        "50M users, 5K events/day, 500K tickets sold in minutes for popular events",
        ["Ticketmaster", "Eventbrite"], ["distributed-locking", "queue", "real-time"]),

    q("ride-pool", "Ride Pooling / Carpooling", "senior", "premium",
        "Design a ride pooling system like UberPool.\nRequirements:\n- Match riders going similar directions\n- Dynamic pricing based on demand\n- ETA updates for each rider\n- Multi-stop route optimization\n- Splitting fares",
        "Route optimization algorithms with geospatial matching",
        "5M rides/day, match within 30s, 10M drivers",
        ["Uber", "Lyft", "BlaBlaCar"], ["geospatial", "optimization", "real-time"]),

    q("content-moderation", "Content Moderation Pipeline", "senior", "premium",
        "Design an automated content moderation system.\nRequirements:\n- Classify text, images, and video\n- ML model scoring + human review queue\n- Appeal process for false positives\n- Real-time blocking for severe violations\n- Audit trail",
        "ML inference pipeline with human-in-the-loop escalation",
        "1B posts/day, <500ms for text, <5s for images",
        ["Meta", "YouTube", "TikTok"], ["ml", "queue", "classification"]),

    q("news-feed-ranking", "Personalized News Feed Ranking", "senior", "premium",
        "Design a ranked news feed (not chronological).\nRequirements:\n- Rank posts by relevance per user\n- Factor in engagement signals\n- A/B test ranking algorithms\n- Avoid filter bubbles\n- Real-time re-ranking on new signals",
        "Feature store for real-time ML ranking at serving time",
        "500M DAU, 10B feed items scored/day",
        ["Meta", "LinkedIn", "Twitter"], ["ml", "feature-store", "recommendation"]),

    q("video-conference", "Video Conferencing (Zoom)", "senior", "premium",
        "Design a video conferencing system.\nRequirements:\n- 1:1 and group video calls (up to 100 participants)\n- Screen sharing\n- Chat and reactions\n- Recording and playback\n- Low latency (<200ms)",
        "SFU vs MCU media server architecture and WebRTC signaling",
        "100M meetings/day, 300M users, 100 participants per call",
        ["Zoom", "Google Meet", "Microsoft Teams"], ["webrtc", "media-server", "real-time"]),

    q("payment-gateway", "Payment Gateway Integration", "senior", "premium",
        "Design a payment gateway aggregator.\nRequirements:\n- Support cards, wallets, bank transfers\n- PCI DSS compliance\n- Retry failed payments\n- Webhook notifications\n- Multi-currency with exchange rates",
        "Idempotency key design for exactly-once payment processing",
        "50M transactions/day, 99.99% uptime, <2s processing",
        ["Stripe", "Adyen", "Square"], ["transactions", "idempotency", "security"]),

    q("warehouse-management", "Warehouse Management System", "senior", "premium",
        "Design a warehouse management and inventory tracking system.\nRequirements:\n- Track inventory across multiple warehouses\n- Order picking optimization\n- Reorder point alerts\n- Barcode/RFID scanning integration\n- Real-time inventory updates",
        "Inventory consistency across distributed warehouses",
        "1M SKUs, 100K orders/day, 50 warehouses",
        ["Amazon", "Shopify", "Walmart"], ["distributed-systems", "real-time", "optimization"]),

    q("document-search", "Full-Text Document Search", "senior", "premium",
        "Design a full-text search engine for documents.\nRequirements:\n- Index millions of documents\n- Support fuzzy matching and faceted search\n- Highlighting search results\n- Search-as-you-type\n- Access control (who can see what)",
        "Inverted index construction and relevance scoring",
        "100M documents, 10K searches/sec, <50ms p99",
        ["Elasticsearch", "Algolia"], ["inverted-index", "search", "caching"]),

    q("cicd-pipeline", "CI/CD Pipeline System", "senior", "premium",
        "Design a CI/CD pipeline execution system.\nRequirements:\n- Define pipelines as YAML\n- Parallel and sequential stages\n- Container-based isolation per job\n- Artifact storage\n- Build caching",
        "Job scheduling and container orchestration for parallel builds",
        "1M builds/day, 10K concurrent builds, <30s queue time",
        ["GitHub Actions", "GitLab CI", "CircleCI"], ["container", "queue", "orchestration"]),

    q("ab-testing", "A/B Testing Platform", "senior", "premium",
        "Design an A/B testing and experimentation platform.\nRequirements:\n- Create experiments with traffic splits\n- Statistical significance calculation\n- Feature flagging integration\n- Metric tracking and reporting\n- Guardrail metrics",
        "Consistent user bucketing and statistical analysis pipeline",
        "1B events/day, 1K concurrent experiments, <1ms assignment",
        ["Google", "Netflix", "Optimizely"], ["statistics", "streaming", "feature-flags"]),

    // Part 2 of Senior (25 more)
    q("live-streaming", "Live Video Streaming (Twitch)", "senior", "premium",
        "Design a live video streaming platform.\nRequirements:\n- Low-latency live streaming (<3s)\n- Chat alongside stream\n- Viewer count and engagement metrics\n- Stream recording (VOD)\n- Transcoding for adaptive quality",
        "RTMP ingest vs WebRTC and adaptive bitrate ladder",
        "10M concurrent viewers, 100K streamers, 50K peak viewers per stream",
        ["Twitch", "YouTube Live"], ["streaming", "cdn", "webrtc"]),

    q("ride-dispatch", "Taxi/Ride Dispatch System", "senior", "premium",
        "Design a centralized taxi dispatch system.\nRequirements:\n- Receive ride requests from app\n- Assign to nearest available driver\n- Handle driver acceptance/rejection\n- Surge pricing zones\n- Trip history",
        "Geohash-based driver indexing for O(1) nearest-driver lookup",
        "1M rides/day, 100K drivers, <5s match time",
        ["Uber", "Lyft", "Grab"], ["geospatial", "matching", "real-time"]),

    q("log-aggregation", "Centralized Log Aggregation", "senior", "premium",
        "Design a centralized logging system.\nRequirements:\n- Collect logs from 10K+ services\n- Full-text search across logs\n- Real-time tail and alerting\n- 30-day retention with tiered storage\n- Structured and unstructured logs",
        "Log ingestion pipeline: Kafka → processing → Elasticsearch",
        "1TB logs/day, 10K queries/sec, <5s ingestion lag",
        ["Datadog", "Splunk", "Elastic"], ["kafka", "elasticsearch", "streaming"]),

    q("api-marketplace", "API Marketplace (RapidAPI)", "senior", "premium",
        "Design an API marketplace platform.\nRequirements:\n- API providers list and manage their APIs\n- API consumers discover and subscribe\n- API key management\n- Usage metering and billing\n- Rate limiting per subscription tier",
        "API proxy layer with metering and multi-tenant rate limiting",
        "100K APIs, 1M developers, 10B API calls/day",
        ["RapidAPI", "AWS Marketplace"], ["api-gateway", "metering", "billing"]),

    q("config-management", "Distributed Config Management", "senior", "premium",
        "Design a distributed configuration management system.\nRequirements:\n- Hierarchical config (environment > service > instance)\n- Real-time config pushes\n- Versioning and rollback\n- Audit log\n- Secret management integration",
        "Watch-based config propagation vs polling",
        "10K services, 1M config keys, <1s propagation",
        ["Consul", "etcd", "AWS AppConfig"], ["distributed-systems", "real-time", "versioning"]),

    q("recommendation-engine", "E-Commerce Recommendation Engine", "senior", "premium",
        "Design a product recommendation engine.\nRequirements:\n- Collaborative filtering (users who bought X also bought Y)\n- Content-based filtering\n- Real-time recommendations based on session\n- A/B testing different models\n- Cold start handling",
        "Real-time feature computation vs batch pre-computation trade-off",
        "100M users, 10M products, 1B recommendations/day",
        ["Amazon", "Netflix", "Spotify"], ["ml", "feature-store", "recommendation"]),

    q("oauth-provider", "OAuth 2.0 Authorization Server", "senior", "premium",
        "Design an OAuth 2.0 authorization server.\nRequirements:\n- Support authorization code, client credentials, refresh token flows\n- Consent management\n- Token introspection and revocation\n- Multi-tenant support\n- PKCE for mobile apps",
        "Token storage and revocation strategy at scale",
        "1B tokens issued/day, 10K client apps, <50ms token validation",
        ["Auth0", "Okta", "Keycloak"], ["oauth", "security", "tokens"]),

    q("dns-system", "DNS Resolution System", "senior", "premium",
        "Design a DNS resolution system.\nRequirements:\n- Recursive and authoritative DNS\n- Caching with TTL\n- DNSSEC support\n- GeoDNS for latency-based routing\n- DDoS protection",
        "DNS cache hierarchy and TTL-based invalidation",
        "1M queries/sec, <10ms resolution, 1B domain records",
        ["Cloudflare", "Route53", "Google DNS"], ["dns", "caching", "networking"]),

    q("data-pipeline", "ETL Data Pipeline", "senior", "premium",
        "Design a data pipeline for ETL processing.\nRequirements:\n- Ingest from multiple sources (DB, API, files)\n- Transform with user-defined logic\n- Load into data warehouse\n- Scheduling and dependency management\n- Error handling and retry",
        "Exactly-once processing semantics in distributed ETL",
        "100TB/day processed, 10K pipelines, 1hr SLA",
        ["Airflow", "dbt", "Fivetran"], ["etl", "scheduling", "data-warehouse"]),

    q("workflow-engine", "Workflow Orchestration Engine", "senior", "premium",
        "Design a workflow orchestration engine.\nRequirements:\n- Define workflows as DAGs\n- Human approval steps\n- Timeout and retry policies\n- Compensating transactions (saga pattern)\n- Visual workflow builder",
        "Saga pattern implementation for distributed transactions",
        "1M workflows/day, 10K concurrent, avg 5 steps per workflow",
        ["Temporal", "Step Functions", "Camunda"], ["saga", "orchestration", "state-machine"]),

    q("metrics-dashboard", "Real-Time Metrics Dashboard", "senior", "premium",
        "Design a real-time metrics dashboard system.\nRequirements:\n- Ingest metrics from 10K+ services\n- Custom dashboards with drag-and-drop\n- Real-time graphs with <5s lag\n- Alerting on metric thresholds\n- 1-year data retention",
        "Time-series storage and downsampling strategy",
        "1B data points/day, 10K dashboards, 100K concurrent viewers",
        ["Datadog", "Grafana", "New Relic"], ["time-series", "streaming", "visualization"]),

    q("multi-region-db", "Multi-Region Database Replication", "senior", "premium",
        "Design a multi-region database replication strategy.\nRequirements:\n- Active-active writes in 3+ regions\n- Conflict resolution for concurrent writes\n- <100ms local read latency\n- Cross-region consistency guarantees\n- Failover without data loss",
        "Conflict resolution: last-write-wins vs CRDTs vs application-level merge",
        "5 regions, 100K writes/sec per region, 99.999% availability",
        ["Google Spanner", "CockroachDB", "AWS Aurora"], ["replication", "crdt", "consistency"]),

    q("iot-platform", "IoT Device Management Platform", "senior", "premium",
        "Design an IoT device management platform.\nRequirements:\n- Device registration and authentication\n- Bi-directional communication (MQTT)\n- OTA firmware updates\n- Telemetry data ingestion\n- Device twin / shadow state",
        "MQTT broker scaling and device shadow consistency",
        "10M devices, 1B telemetry events/day, 100K concurrent connections",
        ["AWS IoT", "Azure IoT Hub"], ["mqtt", "streaming", "device-management"]),

    q("permission-system", "Fine-Grained Permission System (RBAC/ABAC)", "senior", "premium",
        "Design a fine-grained permission system.\nRequirements:\n- Role-based (RBAC) and attribute-based (ABAC) policies\n- Resource-level permissions\n- Permission inheritance and hierarchy\n- Audit trail\n- <5ms evaluation time",
        "Policy evaluation engine: Zanzibar-style tuple-based approach",
        "1B permission checks/day, 100M users, 1B resources",
        ["Google Zanzibar", "Auth0", "Ory"], ["authorization", "graph", "caching"]),

    q("markdown-editor", "Collaborative Markdown Editor", "senior", "premium",
        "Design a collaborative markdown editor with live preview.\nRequirements:\n- Real-time collaboration (multiple cursors)\n- Markdown rendering with syntax highlighting\n- Image upload and embedding\n- Version history\n- Export to PDF",
        "CRDT vs OT for concurrent text editing",
        "10M documents, 100K concurrent editors",
        ["Notion", "HackMD", "Google Docs"], ["crdt", "websocket", "collaboration"]),

    q("coupon-system", "Coupon & Promotion Engine", "senior", "premium",
        "Design a coupon and promotion system for e-commerce.\nRequirements:\n- Multiple coupon types (percentage, fixed, BOGO)\n- Usage limits (global and per-user)\n- Stackable and exclusive rules\n- Real-time validation during checkout\n- Analytics on redemption rates",
        "Atomic coupon redemption count under high concurrency",
        "1B coupons, 100M redemptions/day, <50ms validation",
        ["Amazon", "Shopify"], ["distributed-locking", "caching", "rules-engine"]),

    q("media-processing", "Media Processing Pipeline", "senior", "premium",
        "Design a media processing pipeline.\nRequirements:\n- Accept image/video/audio uploads\n- Transcode, resize, watermark\n- Generate thumbnails\n- Extract metadata\n- Webhook on completion",
        "Fan-out processing with priority queues and idempotent workers",
        "5M uploads/day, avg processing 30s, peak 100K concurrent",
        ["Cloudinary", "Mux", "AWS MediaConvert"], ["queue", "workers", "object-storage"]),

    q("comment-system", "Threaded Comment System", "senior", "premium",
        "Design a threaded comment system (like Reddit).\nRequirements:\n- Nested replies with infinite depth\n- Sort by top/new/controversial\n- Upvote/downvote with score\n- Collapse threads\n- Real-time new comment updates",
        "Tree storage strategies: adjacency list vs materialized path vs nested sets",
        "1B comments, 100M threads, 10K new comments/sec",
        ["Reddit", "Hacker News", "Disqus"], ["database", "tree-structure", "caching"]),

    q("geofencing", "Geofencing & Location Alerts", "senior", "premium",
        "Design a geofencing system for location-based alerts.\nRequirements:\n- Define circular and polygon geofences\n- Trigger enter/exit events in real-time\n- Handle millions of device location updates\n- Campaign targeting by location\n- Historical location analytics",
        "Geospatial indexing for polygon containment checks at scale",
        "10M geofences, 100M devices, 1B location updates/day",
        ["Google Maps", "Radar", "Mapbox"], ["geospatial", "streaming", "real-time"]),

    q("inventory-sync", "Multi-Channel Inventory Sync", "senior", "premium",
        "Design inventory synchronization across multiple sales channels.\nRequirements:\n- Sync stock levels across website, marketplace, POS\n- Handle overselling prevention\n- Batch and real-time sync modes\n- Conflict resolution\n- Audit trail",
        "Event sourcing for inventory state across channels",
        "1M SKUs, 50 channels, 1M inventory updates/day",
        ["Shopify", "Amazon", "Square"], ["event-sourcing", "sync", "distributed-systems"]),

    q("scheduling-system", "Appointment Scheduling System", "senior", "premium",
        "Design an appointment scheduling system.\nRequirements:\n- Provider availability management\n- Time slot booking with conflict prevention\n- Timezone handling\n- Reminders (email/SMS)\n- Cancellation and rescheduling\n- Waitlist",
        "Concurrent booking prevention with optimistic locking",
        "1M providers, 50M bookings/month, 10K concurrent booking attempts",
        ["Calendly", "Acuity", "Square"], ["distributed-locking", "scheduling", "timezone"]),

    // ══════════════════════════════════════════════════════════════════
    // PREMIUM — Expert Level (35 questions)
    // ══════════════════════════════════════════════════════════════════
    q("chatgpt-api", "ChatGPT / LLM API Service", "expert", "premium",
        "Design the backend infrastructure for a ChatGPT-like conversational AI API.\nRequirements:\n- Handle prompt and return streamed response tokens\n- Manage conversation context (multi-turn)\n- Support multiple LLM models\n- Rate limiting and usage tracking\n- Model versioning",
        "GPU-aware load balancing and KV-cache management for LLM inference",
        "1M API calls/day, p99 TTFT < 500ms, 10TB training data",
        ["OpenAI", "Anthropic", "Google"], ["llm", "streaming", "gpu"]),

    q("payment-processing", "Payment Processing System (Stripe)", "expert", "premium",
        "Design a payment processing platform like Stripe.\nRequirements:\n- Process credit/debit card payments\n- Recurring subscriptions\n- Refund and dispute handling\n- Payouts to merchants\n- Idempotency for retries",
        "Distributed transaction management with idempotency and exactly-once processing",
        "500M tx/day, $500B annual volume, <2s processing",
        ["Stripe", "PayPal", "Square"], ["transactions", "idempotency", "consistency"]),

    q("collaborative-editor", "Collaborative Editor (Google Docs)", "expert", "premium",
        "Design a real-time collaborative document editing system.\nRequirements:\n- Multiple users editing simultaneously\n- Conflict resolution without data loss\n- Cursor positioning and presence\n- Version history\n- Offline support",
        "CRDT (Conflict-free Replicated Data Type) vs OT (Operational Transformation)",
        "1B documents, 25M simultaneous editors",
        ["Google", "Notion", "Figma"], ["crdt", "ot", "websocket"]),

    q("ad-targeting", "Digital Ad Targeting (RTB)", "expert", "premium",
        "Design a real-time digital advertising bidding system.\nRequirements:\n- RTB auction in under 100ms\n- User behavioral targeting\n- Inventory management\n- Click/impression attribution\n- Budget pacing",
        "Bid request routing and real-time auction logic under strict latency bounds",
        "1T ad auctions/day, 100ms SLA, 500M user profiles",
        ["Google", "Meta", "The Trade Desk"], ["real-time-bidding", "streaming", "auction"]),

    q("distributed-queue", "Distributed Message Queue (Kafka)", "expert", "premium",
        "Design a distributed message queue system like Kafka.\nRequirements:\n- Pub/sub messaging paradigm\n- Exactly-once delivery semantics\n- Message ordering within partition\n- Retention policies\n- Consumer groups",
        "Leader election, partition replication, and consensus (Raft/Paxos)",
        "10M msgs/sec throughput, 100TB/day retention",
        ["Confluent", "LinkedIn", "AWS"], ["consensus", "replication", "partitioning"]),

    q("cdn", "Global CDN", "expert", "premium",
        "Design a global Content Delivery Network (CDN).\nRequirements:\n- Cache static/dynamic assets at edge PoPs\n- Dynamic routing to nearest PoP\n- Cache invalidation\n- DDoS protection\n- HTTPS termination",
        "Consistent hashing for PoP selection and cascading cache invalidation",
        "200 PoPs globally, 50 Tbps bandwidth",
        ["Cloudflare", "Akamai", "Fastly"], ["cdn", "consistent-hashing", "networking"]),

    q("search-engine", "Web Search Engine", "expert", "premium",
        "Design a web search engine like Google.\nRequirements:\n- Crawl and index billions of pages\n- Full-text search with ranking\n- Real-time index updates\n- Spell correction\n- Query understanding",
        "Inverted index shards management and distributed scoring (TF-IDF/BM25/PageRank)",
        "50B indexed pages, 8.5B searches/day",
        ["Google", "Bing"], ["inverted-index", "pagerank", "distributed-systems"]),

    q("surge-pricing", "Surge Pricing Engine", "expert", "premium",
        "Design a dynamic surge pricing and matching engine (like Uber).\nRequirements:\n- Real-time supply/demand calculation\n- Dynamic multiplier generation\n- Optimal driver-rider matching\n- Multi-stop pool rides\n- Fraud prevention",
        "Sliding time window aggregation on streaming geospatial data",
        "10M concurrent users, 6M drivers, <200ms match",
        ["Uber", "Lyft", "DiDi"], ["stream-processing", "optimization", "geospatial"]),

    q("distributed-cache", "Distributed Cache (Redis Cluster)", "expert", "premium",
        "Design a distributed in-memory caching system.\nRequirements:\n- Key-value storage with TTL\n- Automatic sharding\n- High availability replication\n- Eviction policies (LRU/LFU)\n- Zero-downtime scaling",
        "Hot key detection and mitigation (cache stampede prevention)",
        "100 cache nodes, 10M ops/sec, <1ms latency",
        ["Redis Labs", "AWS ElastiCache"], ["consistent-hashing", "eviction", "replication"]),

    q("fraud-detection", "Real-Time Fraud Detection", "expert", "premium",
        "Design a real-time fraud detection system for payments.\nRequirements:\n- Evaluate risk in < 50ms\n- Rule-based and ML model scoring\n- Adaptive learning from new fraud patterns\n- Manual review queue\n- Explainability",
        "Real-time ML feature serving via feature store under stringent latency",
        "500M tx/day, 50ms p99 decision latency",
        ["Stripe", "Visa", "PayPal"], ["ml", "feature-store", "stream-processing"]),

    q("multiplayer-server", "Multiplayer Game Server", "expert", "premium",
        "Design a 100-player Battle Royale game server.\nRequirements:\n- Low latency state sync (<50ms)\n- Client prediction and server reconciliation\n- Lag compensation\n- Authoritative server physics\n- Matchmaking",
        "State synchronization frequency optimization and delta compression",
        "10M DAU, 1M concurrent players, 20 ticks/sec",
        ["Epic Games", "EA", "Tencent"], ["udp", "state-sync", "matchmaking"]),

    q("crypto-exchange", "Cryptocurrency Exchange", "expert", "premium",
        "Design a centralized cryptocurrency exchange.\nRequirements:\n- Order book matching engine (limit/market orders)\n- Wallet infrastructure (hot/cold storage)\n- Deposit/withdrawal tracking\n- Market data broadcasting\n- High frequency trading APIs",
        "In-memory deterministic matching engine with event sourcing for recovery",
        "1M concurrent users, 100K orders/sec, <1ms matching",
        ["Binance", "Coinbase"], ["order-book", "event-sourcing", "security"]),

    q("distributed-lock", "Global Distributed Lock Service", "expert", "premium",
        "Design a global distributed lock service (like Chubby or Zookeeper).\nRequirements:\n- Mutex locks and reader/writer locks\n- Ephemeral and persistent nodes\n- Watch events on key changes\n- High availability across AZs\n- Strict linearizability",
        "Consensus protocol implementation (Paxos/Raft) for state replication",
        "100K clients, 10K lock ops/sec, 99.999% uptime",
        ["Google", "Apache"], ["consensus", "raft", "locking"]),

    q("serverless-platform", "Serverless Compute (AWS Lambda)", "expert", "premium",
        "Design a serverless compute platform.\nRequirements:\n- Execute user-provided code on trigger\n- Sub-second cold start times\n- Resource isolation (CPU/Mem limits)\n- Auto-scaling to 0 and Infinity\n- Billing per millisecond",
        "MicroVM orchestration (Firecracker) and function snapshotting for cold starts",
        "1B invocations/day, 1M concurrent functions",
        ["AWS", "Google Cloud", "Vercel"], ["virtualization", "orchestration", "sandbox"]),

    q("distributed-fs", "Distributed File System (HDFS)", "expert", "premium",
        "Design a distributed file system for big data.\nRequirements:\n- Store petabytes of large files\n- Fault tolerance against node failures\n- High throughput sequential reads/writes\n- Data locality for processing\n- Metadata management",
        "NameNode architecture and block placement/replication strategy",
        "100PB storage, 10K nodes, 1TB/s aggregate throughput",
        ["Hadoop", "Google", "Databricks"], ["dfs", "replication", "big-data"]),

    q("distributed-sql", "Distributed SQL DB (Spanner)", "expert", "premium",
        "Design a distributed relational database.\nRequirements:\n- ACID multi-row transactions across shards\n- Global consistency\n- High availability\n- SQL querying capabilities\n- Automatic resharding",
        "TrueTime-based concurrency control and distributed Two-Phase Commit with Paxos",
        "10PB data, 1M reads/sec, 50K writes/sec globally",
        ["Google", "Cockroach Labs", "TiDB"], ["distributed-transactions", "paxos", "clock-sync"]),

    q("time-series-db", "Time-Series Database", "expert", "premium",
        "Design a purpose-built time-series database.\nRequirements:\n- Ingest millions of metrics/sec\n- Downsampling and aggregation continuous queries\n- High compression ratio for historical data\n- Range queries with aggregations",
        "LSM-tree optimizations for time-series and Gorilla compression algorithm",
        "10B data points/day, 1M writes/sec",
        ["InfluxData", "Timescale", "Prometheus"], ["time-series", "compression", "lsm-tree"]),

    q("tracing-system", "Distributed Tracing System", "expert", "premium",
        "Design a distributed tracing system (like Jaeger).\nRequirements:\n- Trace requests across hundreds of microservices\n- Adaptive sampling strategy\n- Tail-based sampling for errors/latencies\n- Dependencies graph generation\n- Search capability on trace tags",
        "Tail-based sampling buffering and real-time dependency DAG extraction",
        "1B traces/day, 1TB data/day, trace query <1s",
        ["Uber", "Datadog", "Lightstep"], ["tracing", "observability", "graph"]),

    q("object-storage", "Cloud Object Storage (S3)", "expert", "premium",
        "Design a highly durable cloud object storage service.\nRequirements:\n- Store objects up to 5TB via multipart\n- 99.999999999% (11 9s) durability\n- Metadata search and tagging\n- Versioning and lifecycle policies\n- Event notifications on object creation",
        "Erasure coding for storage efficiency/durability and metadata-data separation",
        "Exabyte scale, trillions of objects, 10M req/sec",
        ["AWS", "Google Cloud", "MinIO"], ["object-storage", "erasure-coding", "consistency"]),

    q("hft-platform", "High-Frequency Trading Platform", "expert", "premium",
        "Design a high-frequency trading backend connecting to market gateways.\nRequirements:\n- Sub-microsecond tick-to-trade latency\n- Reliable market data feed parsing (ITCH/PITCH)\n- Risk check engine\n- Order routing\n- Deterministic replay for backtesting",
        "Kernel bypass networking (DPDK), CPU affinity, and lock-free ring buffers",
        "1M market ticks/sec, 100K orders/sec, <5µs latency",
        ["Citadel", "Optiver", "Jump Trading"], ["low-latency", "cplusplus", "finance"]),

    q("edge-compute", "CDN Edge Computing", "expert", "premium",
        "Design an edge computing platform (like Cloudflare Workers).\nRequirements:\n- Run user code at CDN edge locations\n- 0ms cold start latency\n- Strict isolation between tenants\n- Edge KV storage sync\n- Sub-millisecond execution",
        "V8 Isolate execution model vs traditional container virtualization for density",
        "100M req/sec globally, 10K edge nodes, 1M user scripts",
        ["Cloudflare", "Fastly", "Vercel"], ["v8-isolates", "edge", "sandbox"]),

    q("stream-processing", "Distributed Stream Processing", "expert", "premium",
        "Design a stream processing framework (like Flink).\nRequirements:\n- Process unbounded data streams\n- Exactly-once state semantics\n- Windowing (tumbling, sliding, session)\n- Event-time processing with watermarks\n- Fault tolerance and recovery",
        "Distributed snapshotting algorithm (Chandy-Lamport) for consistent checkpointing",
        "10M events/sec, multi-TB distributed state",
        ["Confluent", "Uber", "Netflix"], ["streaming", "state-management", "watermarks"]),

    q("api-gateway", "Planet-Scale API Gateway", "expert", "premium",
        "Design a hyperscale API gateway.\nRequirements:\n- Route and load balance millions of req/sec\n- SSL termination and protocol translation (gRPC/REST)\n- Dynamic routing rules without restarts\n- Rate limiting, auth, and WAF middleware\n- High observability",
        "Envoy/Nginx-style async event loop architecture and dynamic configuration plane",
        "10M req/sec, <1ms overhead, 10K backend services",
        ["Kong", "AWS", "Google Cloud"], ["api-gateway", "proxy", "load-balancing"]),

    q("secret-manager", "Secret Management Service", "expert", "premium",
        "Design a secret management and encryption service (like Vault).\nRequirements:\n- Securely store credentials and API keys\n- Dynamic, short-lived secret generation\n- Encryption as a Service (transit/at rest)\n- Strict access control and audit logging\n- High availability and disaster recovery",
        "Shamir's Secret Sharing for unseal process and hardware security module (HSM) integration",
        "1M secrets, 100K encrypt/decrypt ops/sec",
        ["HashiCorp", "AWS", "CyberArk"], ["security", "encryption", "hsm"]),

    q("ml-serving", "ML Model Serving Infrastructure", "expert", "premium",
        "Design an infrastructure platform for serving ML models.\nRequirements:\n- Deploy multiple models/versions\n- A/B testing and shadow traffic\n- Model registry and versioning\n- GPU resource sharing and batching\n- Feature fetching during inference",
        "Dynamic batching of inference requests to maximize GPU utilization",
        "100K inferences/sec, 1K active models, <50ms latency",
        ["OpenAI", "Meta", "Google"], ["ml", "gpu", "inference"]),

    q("graph-processing", "Distributed Graph Processing", "expert", "premium",
        "Design a system for bulk synchronous parallel graph processing (Pregel).\nRequirements:\n- Process graphs with billions of vertices/edges\n- PageRank, Connected Components algorithms\n- Fault tolerance across iterations\n- Message passing between vertices\n- Graph partitioning",
        "Vertex-centric messaging model and distributed cyclic barrier synchronization",
        "10B vertices, 1T edges, multi-hour batch jobs",
        ["Google", "Meta"], ["graph", "bsp", "big-data"]),

    q("block-storage", "Cloud Block Storage (EBS)", "expert", "premium",
        "Design a network-attached block storage service.\nRequirements:\n- Provision volumes up to 64TB\n- Attach/detach to VMs dynamically\n- Guaranteed IOPS and throughput provisioning\n- Point-in-time snapshots\n- High durability and availability",
        "Log-structured storage approach and Paxos-replicated storage targets",
        "10M volumes, 100M IOPS aggregate, sub-ms latency",
        ["AWS", "Google Cloud", "Azure"], ["block-storage", "replication", "snapshots"]),

    q("consensus-system", "Distributed Consensus System", "expert", "premium",
        "Design a distributed coordination and consensus system (etcd/Zookeeper).\nRequirements:\n- Provide highly consistent key-value store\n- Leader election primitives\n- Linearizable reads/writes\n- Cluster membership management\n- Watch mechanisms for config changes",
        "Implementing the Raft consensus algorithm: leader election and log replication",
        "thousands of nodes, thousands of reads/sec, hundreds of writes/sec",
        ["CoreOS", "Apache", "Google"], ["raft", "consensus", "coordination"]),

    q("global-load-balancer", "Global Server Load Balancer (GSLB)", "expert", "premium",
        "Design a global load balancer acting as traffic entry point.\nRequirements:\n- Route users to geographically closest healthy PoP\n- Anycast IP routing\n- Health checking at global scale\n- Traffic shifting for blue/green deployment\n- BGP route advertisement",
        "Anycast BGP architecture coupled with tiered health-check aggregation",
        "100M req/sec, multi-Tbps, 99.999% availability",
        ["Google", "Cloudflare", "Fastly"], ["networking", "bgp", "anycast"]),

    q("iam-system", "Identity & Access Management (Cloud IAM)", "expert", "premium",
        "Design a planet-scale Identity and Access Management system.\nRequirements:\n- Manage users, groups, roles, and policies\n- Evaluate access to millions of cloud resources\n- Cross-account trust and federation\n- Audit trails for every API call\n- Propagate policy changes globally within seconds",
        "Distributed policy evaluation caching and conflict-free eventually consistent propagation",
        "10B evaluations/day, 100M identities, <2ms eval latency",
        ["AWS", "Azure", "Google Cloud"], ["iam", "security", "distributed-systems"]),

    q("job-scheduler", "Distributed Cluster Scheduler (Kubernetes/Borg)", "expert", "premium",
        "Design a cluster management and container scheduling system.\nRequirements:\n- Schedule tasks/containers across 10K+ nodes\n- Resource bin-packing (CPU/Mem/GPU)\n- Handle node failures and task rescheduling\n- Support long-running services and batch jobs\n- Preemption and priority queues",
        "Optimistic concurrency control in the API server and multi-scheduler architecture",
        "10K nodes, 100K pods, 1K scheduling decisions/sec",
        ["Google", "CNCF", "HashiCorp"], ["orchestration", "kubernetes", "scheduling"]),

    q("vpc-networking", "Virtual Private Cloud (VPC) SDN", "expert", "premium",
        "Design a Software-Defined Networking architecture for a cloud VPC.\nRequirements:\n- Tenant isolation and private IP addressing\n- Distributed virtual routers and switches\n- Security groups / stateful firewalls\n- NAT gateways and internet access\n- VPC peering",
        "Encapsulation protocols (VXLAN/Geneve) and distributed control plane vs data plane",
        "1M VPCs, 100M VMs, terabits of throughput",
        ["AWS", "Google Cloud", "Azure"], ["sdn", "networking", "virtualization"]),

    q("financial-ledger", "Double-Entry Financial Ledger", "expert", "premium",
        "Design a core financial ledger for a fintech bank.\nRequirements:\n- Double-entry accounting principles (credits=debits)\n- Absolute precision (no floating point errors)\n- Auditable, immutable transaction history\n- High write throughput for transactions\n- EOD (End of Day) reconciliation processing",
        "Event sourcing with immutable append-only logs and snapshotting for aggregate balances",
        "10M accounts, 1M tx/day, 100% precision",
        ["Stripe", "Monzo", "Plaid"], ["event-sourcing", "fintech", "consistency"]),

    q("distributed-db", "Planetary-Scale NoSQL DB (DynamoDB)", "expert", "premium",
        "Design a distributed, highly available NoSQL database.\nRequirements:\n- Predictable single-digit ms latency at any scale\n- Seamless partition splitting and scaling\n- Tunable consistency (eventual vs strong)\n- Secondary indexes (GSI/LSI)\n- Time-to-Live (TTL) expiration",
        "B-tree index structures combined with consistent hashing and vector clocks",
        "100TB data, 10M reads/sec, 1M writes/sec",
        ["AWS", "Cassandra", "ScyllaDB"], ["nosql", "consistent-hashing", "b-tree"]),

    q("anomaly-detection", "AIOps Anomaly Detection", "expert", "premium",
        "Design an AIOps system for infrastructure anomaly detection.\nRequirements:\n- Ingest millions of time-series metrics\n- Unsupervised ML models for baselining\n- Detect anomalies (spikes, drops, trend shifts)\n- Correlate anomalies across services\n- Alert fatigue prevention",
        "Streaming ML inference and graph-based correlation of alerts",
        "10M metrics/min, 1K active ML models, <1min alerting",
        ["Datadog", "Dynatrace", "AppDynamics"], ["ml", "time-series", "streaming"])
];

// ─────────────────────────────────────────────────────────────────────
// Helper functions
// ─────────────────────────────────────────────────────────────────────

export function getQuestionById(id: string): SystemDesignQuestion | undefined {
    return SYSTEM_DESIGN_QUESTIONS.find(q => q.id === id);
}

export function getQuestionsByDifficulty(difficulty: SystemDesignQuestion['difficulty']): SystemDesignQuestion[] {
    return SYSTEM_DESIGN_QUESTIONS.filter(q => q.difficulty === difficulty);
}

export function getQuestionsByPlan(plan: SystemDesignQuestion['plan']): SystemDesignQuestion[] {
    return SYSTEM_DESIGN_QUESTIONS.filter(q => q.plan === plan);
}

export function getRandomQuestion(difficulty?: SystemDesignQuestion['difficulty'], plan?: SystemDesignQuestion['plan']): SystemDesignQuestion {
    let pool = SYSTEM_DESIGN_QUESTIONS;

    // First apply plan filter (strict security)
    if (plan) {
        pool = pool.filter(q => q.plan === plan);
    }

    // Then apply difficulty filter
    if (difficulty) {
        const difficultyPool = pool.filter(q => q.difficulty === difficulty);
        // If no questions match the combination, fallback to just the plan pool
        if (difficultyPool.length > 0) {
            pool = difficultyPool;
        }
    }

    return pool[Math.floor(Math.random() * pool.length)];
}

export function getFreeQuestions(): SystemDesignQuestion[] {
    return SYSTEM_DESIGN_QUESTIONS.filter(q => q.plan === "free");
}

export function getPremiumQuestions(): SystemDesignQuestion[] {
    return SYSTEM_DESIGN_QUESTIONS.filter(q => q.plan === "premium");
}
