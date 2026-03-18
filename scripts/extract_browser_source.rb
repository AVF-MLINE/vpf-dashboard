# frozen_string_literal: true

require 'cgi'

input_path = ARGV.fetch(0) do
  warn 'Usage: ruby scripts/extract_browser_source.rb INPUT_HTML [OUTPUT_HTML]'
  exit 1
end

output_path = ARGV[1]
html = File.read(input_path)

lines = html.scan(%r{<td class="line-content">(.*?)</td>}m).flatten.map do |line|
  sanitized = line.gsub(/<br\s*\/?>/, "\n").gsub(/<[^>]+>/, '')
  CGI.unescapeHTML(sanitized)
end

content = lines.join("\n")

if output_path
  File.write(output_path, content)
else
  puts content
end
