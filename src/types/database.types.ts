export type IncidentStatus =
  | "NEEDS_REVIEW"
  | "OPEN"
  | "COMPLAINT_PENDING"
  | "COMPLAINT_SUBMITTED"
  | "REPAIR_PENDING"
  | "RESOLVED"
  | "REOPENED"
  | "REJECTED";

export type AiServiceStatus = "pending" | "success" | "unavailable" | "invalid_response";
export type AiClassification = "likely_hazard" | "uncertain" | "unlikely";

export type IncidentInsert = {
  id?: string;
  tracking_id?: string;
  status?: IncidentStatus;
  latitude: number;
  longitude: number;
  ai_service_status?: AiServiceStatus;
  ai_classification?: AiClassification | null;
  ai_confidence?: number | null;
  ai_reason?: string | null;
  ai_model?: string | null;
  ai_assessed_at?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ReportInsert = {
  id?: string;
  incident_id: string;
  submission_key: string;
  evidence_bucket?: string;
  evidence_path: string;
  description?: string | null;
  created_at?: string;
};

export type IncidentHistoryInsert = {
  id?: string;
  incident_id: string;
  actor_id?: string | null;
  actor_type: "system" | "user";
  event_type: string;
  previous_status?: string | null;
  new_status?: string | null;
  created_at?: string;
};

export interface Database {
  public: {
    Tables: {
      incidents: {
        Row: {
          id: string;
          tracking_id: string;
          status: IncidentStatus;
          latitude: number;
          longitude: number;
          ai_service_status: AiServiceStatus;
          ai_classification: AiClassification | null;
          ai_confidence: number | null;
          ai_reason: string | null;
          ai_model: string | null;
          ai_assessed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: IncidentInsert;
        Update: Partial<IncidentInsert>;
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          incident_id: string;
          submission_key: string;
          evidence_bucket: string;
          evidence_path: string;
          description: string | null;
          created_at: string;
        };
        Insert: ReportInsert;
        Update: Partial<ReportInsert>;
        Relationships: [
          {
            foreignKeyName: "reports_incident_id_fkey";
            columns: ["incident_id"];
            isOneToOne: false;
            referencedRelation: "incidents";
            referencedColumns: ["id"];
          },
        ];
      };
      incident_history: {
        Row: {
          id: string;
          incident_id: string;
          actor_id: string | null;
          actor_type: "system" | "user";
          event_type: string;
          previous_status: string | null;
          new_status: string | null;
          created_at: string;
        };
        Insert: IncidentHistoryInsert;
        Update: Partial<IncidentHistoryInsert>;
        Relationships: [
          {
            foreignKeyName: "incident_history_incident_id_fkey";
            columns: ["incident_id"];
            isOneToOne: false;
            referencedRelation: "incidents";
            referencedColumns: ["id"];
          },
        ];
      };
      repair_evidence: {
        Row: {
          id: string;
          incident_id: string;
          submitter_id: string;
          submission_key: string;
          evidence_bucket: string;
          evidence_path: string;
          latitude: number | null;
          longitude: number | null;
          notes: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          incident_id: string;
          submitter_id: string;
          submission_key: string;
          evidence_bucket?: string;
          evidence_path: string;
          latitude?: number | null;
          longitude?: number | null;
          notes?: string | null;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["repair_evidence"]["Insert"]>;
        Relationships: [];
      };
      report_reviews: {
        Row: {
          id: string;
          report_id: string;
          incident_id: string;
          reviewer_id: string;
          decision: "approve" | "reject";
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_id: string;
          incident_id: string;
          reviewer_id: string;
          decision: "approve" | "reject";
          reason: string;
          created_at?: string;
        };
        Update: {
          decision?: "approve" | "reject";
          reason?: string;
        };
        Relationships: [];
      };
      repair_reviews: {
        Row: {
          id: string;
          incident_id: string;
          repair_evidence_id: string;
          reviewer_id: string;
          decision: "approve" | "reject" | "request_more";
          reason: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          incident_id: string;
          repair_evidence_id: string;
          reviewer_id: string;
          decision: "approve" | "reject" | "request_more";
          reason: string;
          created_at?: string;
        };
        Update: {
          decision?: "approve" | "reject" | "request_more";
          reason?: string;
        };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      lookup_citizen_report: {
        Args: { p_submission_key: string };
        Returns: Array<{
          incident_id: string;
          tracking_id: string;
          status: IncidentStatus;
          latitude: number;
          longitude: number;
          ai_service_status: AiServiceStatus;
          ai_classification: AiClassification | null;
          ai_confidence: number | null;
          ai_reason: string | null;
          ai_model: string | null;
          ai_assessed_at: string | null;
          created_at: string;
        }>;
      };
      submit_citizen_report: {
        Args: {
          p_submission_key: string;
          p_latitude: number;
          p_longitude: number;
          p_evidence_path: string;
          p_description: string | null;
        };
        Returns: Array<{
          incident_id: string;
          tracking_id: string;
          status: IncidentStatus;
          latitude: number;
          longitude: number;
          ai_service_status: AiServiceStatus;
          ai_classification: AiClassification | null;
          ai_confidence: number | null;
          ai_reason: string | null;
          ai_model: string | null;
          ai_assessed_at: string | null;
          created_at: string;
          duplicate_submission: boolean;
        }>;
      };
      record_hazard_assessment: {
        Args: {
          p_incident_id: string;
          p_service_status: Exclude<AiServiceStatus, "pending">;
          p_classification: AiClassification | null;
          p_confidence: number | null;
          p_reason: string | null;
          p_model: string | null;
          p_assessed_at: string | null;
        };
        Returns: undefined;
      };
      submit_repair_evidence: {
        Args: {
          p_incident_id: string;
          p_submission_key: string;
          p_evidence_path: string;
          p_latitude: number | null;
          p_longitude: number | null;
        };
        Returns: Array<{
          repair_evidence_id: string;
          incident_id: string;
          tracking_id: string;
          status: IncidentStatus;
          created_at: string;
          duplicate_submission: boolean;
        }>;
      };
      submit_repair_evidence_with_notes: {
        Args: {
          p_incident_id: string;
          p_submission_key: string;
          p_evidence_path: string;
          p_latitude: number | null;
          p_longitude: number | null;
          p_notes: string | null;
        };
        Returns: Array<{
          repair_evidence_id: string;
          incident_id: string;
          tracking_id: string;
          status: IncidentStatus;
          created_at: string;
          duplicate_submission: boolean;
        }>;
      };
      review_repair_evidence: {
        Args: {
          p_repair_evidence_id: string;
          p_decision: "approve" | "reject" | "request_more";
          p_reason: string;
        };
        Returns: Array<{
          incident_id: string;
          tracking_id: string;
          status: IncidentStatus;
          decision: "approve" | "reject" | "request_more";
        }>;
      };
      review_citizen_report: {
        Args: {
          p_report_id: string;
          p_decision: "approve" | "reject";
          p_reason: string;
        };
        Returns: Array<{
          incident_id: string;
          tracking_id: string;
          status: IncidentStatus;
          decision: "approve" | "reject";
        }>;
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
}
