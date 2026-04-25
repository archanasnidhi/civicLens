from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, Text, ARRAY, ForeignKey, JSON
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    phone_number = Column(String(15), unique=True, nullable=False)
    name = Column(String(100))
    password = Column(String(100), default="1234")   # ✅ ONLY ADDED LINE
    city = Column(String(100), default="Bengaluru")
    total_reports_filed = Column(Integer, default=0)
    firebase_uid = Column(String(200))
    is_admin = Column(Boolean, default=False)
    department_id = Column(UUID(as_uuid=True), ForeignKey("departments.id"), nullable=True)
    joined_date = Column(DateTime, default=func.now())
    created_at = Column(DateTime, default=func.now())
    reports = relationship("Report", back_populates="user")

class Municipality(Base):
    __tablename__ = "municipalities"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    city = Column(String(100), default="Bengaluru")
    twitter_handle = Column(String(100))
    average_resolution_time = Column(Float, default=0)
    total_reports = Column(Integer, default=0)
    resolved_count = Column(Integer, default=0)
    pending_count = Column(Integer, default=0)
    leaderboard_rank = Column(Integer, default=0)
    leaderboard_score = Column(Float, default=0)
    last_calculated_at = Column(DateTime, default=func.now())
    created_at = Column(DateTime, default=func.now())
    departments = relationship("Department", back_populates="municipality")

class Department(Base):
    __tablename__ = "departments"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    municipality_id = Column(UUID(as_uuid=True), ForeignKey("municipalities.id"))
    responsible_for = Column(ARRAY(Text))
    contact_email = Column(String(200))
    twitter_handle = Column(String(100))
    created_at = Column(DateTime, default=func.now())
    municipality = relationship("Municipality", back_populates="departments")
    reports = relationship("Report", back_populates="department")

class Cluster(Base):
    __tablename__ = "clusters"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    radius_meters = Column(Float, default=50)
    report_count = Column(Integer, default=1)
    issue_type = Column(String(100))
    highest_severity = Column(Float, default=0)
    first_reported_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    reports = relationship("Report", back_populates="cluster")

class Report(Base):
    __tablename__ = "reports"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    photo_url = Column(Text)
    gps_latitude = Column(Float, nullable=False)
    gps_longitude = Column(Float, nullable=False)
    address = Column(Text)
    issue_type = Column(String(100))
    severity_score = Column(Float, default=0)
    danger_score = Column(Float, default=0)
    department_id = Column(UUID(as_uuid=True), ForeignKey("departments.id"), nullable=True)
    municipality_id = Column(UUID(as_uuid=True), ForeignKey("municipalities.id"), nullable=True)
    status = Column(String(50), default="Filed")
    deadline = Column(DateTime)
    escalation_level = Column(Integer, default=0)
    cluster_id = Column(UUID(as_uuid=True), ForeignKey("clusters.id"), nullable=True)
    upvote_count = Column(Integer, default=0)
    pressure_score = Column(Float, default=0)
    ai_confidence = Column(Float, default=0)
    description = Column(Text)
    weather_condition = Column(String(100))
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    user = relationship("User", back_populates="reports")
    department = relationship("Department", back_populates="reports")
    cluster = relationship("Cluster", back_populates="reports")
    municipality = relationship("Municipality")
    status_history = relationship("StatusHistory", back_populates="report")

class StatusHistory(Base):
    __tablename__ = "status_history"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    report_id = Column(UUID(as_uuid=True), ForeignKey("reports.id", ondelete="CASCADE"))
    old_status = Column(String(50))
    new_status = Column(String(50), nullable=False)
    changed_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    changed_at = Column(DateTime, default=func.now())
    notes = Column(Text)
    report = relationship("Report", back_populates="status_history")

class Escalation(Base):
    __tablename__ = "escalations"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    report_id = Column(UUID(as_uuid=True), ForeignKey("reports.id", ondelete="CASCADE"))
    escalated_at = Column(DateTime, default=func.now())
    escalated_to = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    reason = Column(Text)
    resolved_after_escalation = Column(Boolean, default=False)

class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_type = Column(String(100), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    report_id = Column(UUID(as_uuid=True), ForeignKey("reports.id"), nullable=True)
    event_metadata = Column(JSONB)
    created_at = Column(DateTime, default=func.now())