import pandas as pd
import json

# Load the JSON data
# Option 1: If reading from a file
with open('data.json', 'r') as f:
    data = json.load(f)

# Option 2: If you have the data as a variable (paste your JSON here)
data = {

}

# Extract papers data
papers = data['zambian_academic_papers']

# Create a list to store flattened paper records
flattened_papers = []

for paper_entry in papers:
    paper_info = paper_entry['paper']
    references = paper_entry.get('references', [])
    
    # Create base record with paper info
    record = {
        'author': paper_info.get('author'),
        'title': paper_info.get('title'),
        'university': paper_info.get('university'),
        'department': paper_info.get('department'),
        'location': paper_info.get('location'),
        'year': paper_info.get('year'),
        'type': paper_info.get('type'),
        'publisher': paper_info.get('publisher'),
        'repository': paper_info.get('repository'),
        'uri': paper_info.get('uri'),
        # Convert subjects list to semicolon-separated string
        'subjects': '; '.join(paper_info.get('subjects', [])) if paper_info.get('subjects') else None,
        # Add reference count
        'reference_count': len(references),
        # Add first few references as sample (optional)
        'sample_references': '; '.join([ref.get('title', 'No title') for ref in references[:3]]) if references else None
    }
    
    flattened_papers.append(record)

# Create DataFrame
df = pd.DataFrame(flattened_papers)

# Save to CSV
df.to_csv('zambian_academic_papers.csv', index=False, encoding='utf-8')

print(f"Converted {len(df)} papers to CSV")
print("\nColumn names:")
print(list(df.columns))
print("\nFirst few rows:")
print(df.head())

# Optional: Create a separate references CSV
references_data = []
for i, paper_entry in enumerate(papers):
    paper_title = paper_entry['paper'].get('title')
    references = paper_entry.get('references', [])
    
    for ref in references:
        ref_record = {
            'paper_id': i,
            'paper_title': paper_title,
            'ref_author': ref.get('author'),
            'ref_title': ref.get('title'),
            'ref_publisher': ref.get('publisher'),
            'ref_year': ref.get('year'),
            'ref_pages': ref.get('pages'),
            'ref_journal': ref.get('journal'),
            'ref_url': ref.get('url'),
            'ref_doi': ref.get('doi')
        }
        references_data.append(ref_record)

# Create references DataFrame
if references_data:
    refs_df = pd.DataFrame(references_data)
    refs_df.to_csv('zambian_papers_references.csv', index=False, encoding='utf-8')
    print(f"\nAlso created references CSV with {len(refs_df)} reference entries")

# Display basic statistics
print(f"\nDataset Statistics:")
print(f"Total papers: {len(df)}")
print(f"Year range: {df['year'].min()} - {df['year'].max()}")
print(f"Universities: {df['university'].value_counts().to_dict()}")
print(f"Most common publisher: {df['publisher'].value_counts().head(1).to_dict()}")