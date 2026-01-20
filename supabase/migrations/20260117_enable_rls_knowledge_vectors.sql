-- Enable RLS on knowledge_vectors table
-- This table contains vector embeddings for knowledge base search

ALTER TABLE public.knowledge_vectors ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public read access (vectors are not sensitive)
CREATE POLICY "Allow public read access to knowledge vectors"
ON public.knowledge_vectors
FOR SELECT
TO public
USING (true);

-- Policy: Only service role can insert/update/delete
CREATE POLICY "Only service role can modify knowledge vectors"
ON public.knowledge_vectors
FOR ALL
TO authenticated
USING (false)
WITH CHECK (false);

-- Comment explaining the security model
COMMENT ON TABLE public.knowledge_vectors IS 'Vector embeddings for knowledge base semantic search. Public read, admin-only write.';
