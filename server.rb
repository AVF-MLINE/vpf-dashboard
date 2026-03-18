# frozen_string_literal: true

require 'webrick'

APP_ROOT = File.expand_path(__dir__)
REACT_INDEX_PATH = File.join(APP_ROOT, 'public', 'react-build', 'index.html')

server = WEBrick::HTTPServer.new(
  Port: Integer(ENV.fetch('PORT', '9292')),
  BindAddress: ENV.fetch('HOST', '127.0.0.1'),
  AccessLog: [],
  Logger: WEBrick::Log.new($stderr, WEBrick::Log::WARN)
)

server.mount '/assets', WEBrick::HTTPServlet::FileHandler, File.join(APP_ROOT, 'public', 'assets')
server.mount '/images', WEBrick::HTTPServlet::FileHandler, File.join(APP_ROOT, 'public', 'images')
server.mount '/react-assets', WEBrick::HTTPServlet::FileHandler, File.join(APP_ROOT, 'public', 'react-build')

server.mount_proc '/' do |request, response|
  case request.path
  when '/', '/react', '/react/'
    response.status = 302
    response['Location'] = '/reactv2'
    response.body = ''
  when '/reactv2', '/reactv2/'
    if File.exist?(REACT_INDEX_PATH)
      response.status = 200
      response['Content-Type'] = 'text/html; charset=utf-8'
      response.body = File.read(REACT_INDEX_PATH)
    else
      response.status = 503
      response['Content-Type'] = 'text/plain; charset=utf-8'
      response.body = 'React build is missing. Run `npm run build:react`.'
    end
  else
    response.status = 404
    response['Content-Type'] = 'text/plain; charset=utf-8'
    response.body = 'Not Found'
  end
end

trap('INT') { server.shutdown }
trap('TERM') { server.shutdown }

server.start
