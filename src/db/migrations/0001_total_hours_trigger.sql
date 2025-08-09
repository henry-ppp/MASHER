-- Custom SQL migration file, put your code below! --

CREATE OR REPLACE FUNCTION update_total_assigned_hours()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle INSERT
  IF TG_OP = 'INSERT' THEN
    UPDATE ta_applications 
    SET total_assigned_hours = total_assigned_hours + NEW.assigned_hours
    WHERE id = NEW.application_id;
    RETURN NEW;
  END IF;
  
  -- Handle UPDATE
  IF TG_OP = 'UPDATE' THEN
    UPDATE ta_applications 
    SET total_assigned_hours = total_assigned_hours - OLD.assigned_hours + NEW.assigned_hours
    WHERE id = NEW.application_id;
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    UPDATE ta_applications 
    SET total_assigned_hours = total_assigned_hours - OLD.assigned_hours
    WHERE id = OLD.application_id;
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ta_allocations_total_hours_trigger
  AFTER INSERT OR UPDATE OR DELETE ON ta_allocations
  FOR EACH ROW
  EXECUTE FUNCTION update_total_assigned_hours();