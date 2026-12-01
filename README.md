GeoPulse – Hyper-Local Retail Mobility Analytics

1. Project Overview

GeoPulse is a retail mobility analytics project designed to analyse anonymised GPS movement and customer store visits.

The project uses customer movement and store visit records to understand shopping patterns, identify relationships between stores, analyse customer overlap and assess potential store cannibalisation.

The objective is to convert location-based data into meaningful insights that can support retail business decisions.

2. Project Objectives

- Analyse customer movement patterns.
- Identify customer visits across different stores.
- Measure customer overlap between stores.
- Analyse consecutive store-to-store transitions.
- Identify potential store cannibalisation risks.
- Perform data quality and movement-speed analysis.
- Generate structured analytical reports for business insights.

3. Current Technology Stack

Technology| Purpose
Python| Data analysis and processing
Pandas| Data manipulation and analysis
CSV| Input datasets and analytical outputs
Pytest| Unit testing

Planned Architecture

The following technologies are part of the intended project architecture and are not yet implemented in the current scripts:

- Snowflake – cloud data warehousing.
- Apache Sedona / PySpark – scalable geospatial data processing.
- dbt – data transformation and modelling.
- Kepler.gl – geospatial data visualisation.

4. Implemented Analytics Modules

4.1 Customer Mobility and Movement Analysis

Analyses customer movement records to understand location-based activity and movement patterns.

4.2 Store Affinity Analysis

Identifies relationships between stores based on shared customers.

Key metrics:

- Unique customers per store.
- Shared customers between store pairs.
- Jaccard similarity.
- Store similarity matrix.

4.3 Store Transition Analysis

Examines consecutive store visits made by customers.

Key metrics:

- From-store and to-store combinations.
- Transition count.
- Unique customers involved.
- Average time between consecutive store observations.
- Transition percentage.

Note: The time metric represents the difference between recorded timestamps. It is not independently verified travel duration.

4.4 Store Cannibalisation Analysis

Evaluates customer overlap between pairs of stores to identify potential cannibalisation risks.

Key metrics:

- Shared customers.
- Smaller-store customer count.
- Customer overlap percentage.
- Jaccard similarity.
- Overlap classification.

Classification thresholds:

Overlap Percentage| Classification
60% or above| High
30% to below 60%| Moderate
Below 30%| Low

These classifications are analytical indicators, not proof of actual sales cannibalisation.

4.5 Data Quality and Movement Analysis

Includes data quality checks, customer movement consistency analysis, visit-pattern analysis and movement-speed anomaly detection.

5. Project Structure

GeoPulse/
│
├── data/
│   ├── raw/
│   └── processed/
│
├── scripts/
│   ├── customer_mobility_store_analysis.py
│   ├── customer_movement_analysis.py
│   ├── customer_movement_consistency.py
│   ├── customer_store_visit_patterns.py
│   ├── data_quality_check.py
│   ├── movement_speed_anomaly.py
│   ├── store_affinity_analysis.py
│   ├── store_analytics.py
│   ├── store_cannibalisation_analysis.py
│   └── store_transition_analysis.py
│
├── tests/
│
├── docs/
│
├── snowflake/
│
├── spark/
│
├── dbt/
│
├── dashboard/
│
├── airflow/
│
├── notebooks/
│
├── src/
│
├── README.md
└── .gitignore

6. Input Dataset

The current analytical scripts use a processed GPS dataset:

"data/processed/cleaned_gps_data.csv"

Important columns include:

Column| Description
customer_id| Anonymised customer identifier
timestamp| Recorded event timestamp
latitude| Geographic latitude
longitude| Geographic longitude
store_id| Store identifier
location_type| Identifies Store or Movement records

7. Generated Analytical Outputs

The implemented scripts generate reports under "data/processed/".

Examples include:

- "store_affinity_counts.csv"
- "store_customer_overlap.csv"
- "store_similarity_matrix.csv"
- "store_transitions.csv"
- "store_cannibalisation_risk.csv"

These outputs support further analysis and reporting.

8. Running the Project

Install Dependencies

py -m pip install pandas pytest

Run Store Affinity Analysis

py scripts/store_affinity_analysis.py

Run Store Transition Analysis

py scripts/store_transition_analysis.py

Run Store Cannibalisation Analysis

py scripts/store_cannibalisation_analysis.py

Run Unit Tests

py -m pytest -q

9. Testing and Validation

The project includes automated unit tests to validate analytical functionality, input validation and important edge cases.

Testing helps ensure that analytical calculations produce consistent results and handle invalid or incomplete records appropriately.

10. Future Enhancements

- Integrate Snowflake for structured data storage.
- Implement scalable spatial processing using PySpark and Apache Sedona.
- Develop dbt staging, intermediate and analytical models.
- Build interactive geospatial visualisations using Kepler.gl.
- Develop automated data pipelines.
- Enhance store catchment and location-selection analysis.
- Integrate analytical outputs into an interactive dashboard.

11. Expected Business Value

GeoPulse aims to help retail businesses:

- Understand customer movement and store visitation behaviour.
- Identify stores sharing similar customer bases.
- Discover customer movement between stores.
- Evaluate potential store cannibalisation.
- Support data-driven retail location planning.

---

GeoPulse – Turning Retail Mobility Data into Actionable Insights.