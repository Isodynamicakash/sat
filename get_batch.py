import anthropic



response = client.messages.batches.list()

for batch in response:
    print(f"ID: {batch.id} | Status: {batch.processing_status} | Created: {batch.created_at}")