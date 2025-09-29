import { createClient } from '@supabase/supabase-js';


// Initialize Supabase client
// Using direct values from project configuration
const supabaseUrl = 'https://kxfvmleuqeoxnymnlrna.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4ZnZtbGV1cWVveG55bW5scm5hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA2MDc3MjIsImV4cCI6MjA2NjE4MzcyMn0.RYeQhG2MY5HPsiowyIEHsk5QsJTNT4XyThefUEixJOk';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };