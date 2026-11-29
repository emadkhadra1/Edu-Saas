from .seed import run


def post_init_hook(env):
    run(env)
