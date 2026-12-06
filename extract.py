import os

base_path = '/Users/apple/Desktop/Laravel/BN-Traders/bn-traders'
index_path = os.path.join(base_path, 'wish-1.0.0/index.html')

with open(index_path, 'r') as f:
    lines = f.readlines()

def write_partial(name, start, end):
    path = os.path.join(base_path, f'resources/views/frontend/partials/{name}.blade.php')
    with open(path, 'w') as f:
        f.writelines(lines[start-1:end])

# Header 22-77
write_partial('header', 22, 77)

# Menu 79-99
write_partial('menu', 79, 99)

# Newsletter 476-503
write_partial('newsletter', 476, 503)

# Footer 505-536
write_partial('footer', 505, 536)

print("Partials created successfully")
