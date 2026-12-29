SELECT city, COUNT(*) AS provider_count
FROM providers
GROUP BY city
ORDER BY city;
