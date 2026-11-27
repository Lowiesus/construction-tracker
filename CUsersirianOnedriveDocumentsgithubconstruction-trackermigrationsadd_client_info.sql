-- Add client contact information to projects table
ALTER TABLE projects 
ADD COLUMN IF NOT EXISTS client_name VARCHAR(255),
ADD COLUMN IF NOT EXISTS client_email VARCHAR(255),
ADD COLUMN IF NOT EXISTS client_company VARCHAR(255);

-- Add NOT NULL constraint for client_email (required per user preference)
-- First update any existing rows with a placeholder, then add constraint
UPDATE projects SET client_email = 'pending@setup.required' WHERE client_email IS NULL;
ALTER TABLE projects ALTER COLUMN client_email SET NOT NULL;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_projects_client_email ON projects(client_email);

-- Comment for documentation
COMMENT ON COLUMN projects.client_name IS 'Client contact name';
COMMENT ON COLUMN projects.client_email IS 'Client email for invoice notifications (required)';
COMMENT ON COLUMN projects.client_company IS 'Client company name';
