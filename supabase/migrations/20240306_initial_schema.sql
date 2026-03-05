-- Create novels table
CREATE TABLE novels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    cover_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create chapters table
CREATE TABLE chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    novel_id UUID REFERENCES novels(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    order_index INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create characters table
CREATE TABLE characters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    novel_id UUID REFERENCES novels(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create settings table
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    novel_id UUID REFERENCES novels(id) ON DELETE CASCADE NOT NULL,
    category TEXT NOT NULL, -- Location, History, Magic, etc.
    title TEXT NOT NULL,
    content TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE novels ENABLE ROW LEVEL SECURITY;
ALTER TABLE chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Policies for novels
CREATE POLICY "Users can view their own novels" ON novels
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own novels" ON novels
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own novels" ON novels
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own novels" ON novels
    FOR DELETE USING (auth.uid() = user_id);

-- Policies for chapters
CREATE POLICY "Users can view chapters of their novels" ON chapters
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = chapters.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert chapters to their novels" ON chapters
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = chapters.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update chapters of their novels" ON chapters
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = chapters.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete chapters of their novels" ON chapters
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = chapters.novel_id AND novels.user_id = auth.uid()
        )
    );

-- Policies for characters
CREATE POLICY "Users can view characters of their novels" ON characters
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = characters.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert characters to their novels" ON characters
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = characters.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update characters of their novels" ON characters
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = characters.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete characters of their novels" ON characters
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = characters.novel_id AND novels.user_id = auth.uid()
        )
    );

-- Policies for settings
CREATE POLICY "Users can view settings of their novels" ON settings
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = settings.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert settings to their novels" ON settings
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = settings.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update settings of their novels" ON settings
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = settings.novel_id AND novels.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete settings of their novels" ON settings
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM novels WHERE novels.id = settings.novel_id AND novels.user_id = auth.uid()
        )
    );

-- Grant permissions to authenticated users
GRANT ALL ON novels TO authenticated;
GRANT ALL ON chapters TO authenticated;
GRANT ALL ON characters TO authenticated;
GRANT ALL ON settings TO authenticated;

GRANT ALL ON novels TO service_role;
GRANT ALL ON chapters TO service_role;
GRANT ALL ON characters TO service_role;
GRANT ALL ON settings TO service_role;
